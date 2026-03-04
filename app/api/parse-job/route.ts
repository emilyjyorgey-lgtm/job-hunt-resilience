import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

const client = new Anthropic();

const SYSTEM = `You are a job listing parser. Use web search to fetch and analyze job listings from Seek, LinkedIn, Indeed, or company career pages. Extract all relevant details carefully.

Evaluate fit for a Senior Product Designer with: 8 years experience, psychology background, strong track record in AI products, complex enterprise systems, and research-led design practice.

Return ONLY a valid JSON object — no markdown, no code blocks, no explanation. Just the raw JSON.`;

const USER_TEMPLATE = (url: string) => `Fetch and parse the job listing at this URL: ${url}

Return ONLY this JSON (no markdown, no backticks):
{
  "title": "Job title",
  "company": "Company name",
  "location": "City, State/Country or Remote",
  "salary": "Salary range as string, or null if not listed",
  "type": "Full-time / Contract / Part-time",
  "description": "2-3 sentence summary of the role and team context",
  "requirements": ["top 3-4 must-have skills or experience areas"],
  "designSignals": "What this specific role values in a designer — culture, craft, process",
  "fitScore": 3,
  "fitReason": "One honest sentence explaining the fit score"
}

fitScore must be an integer 1-5. Be honest — 3 is neutral, 4+ means genuinely strong fit.`;

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    const messages: Anthropic.MessageParam[] = [
      { role: "user", content: USER_TEMPLATE(url) },
    ];

    // Loop to handle tool_use turns (web_search is a built-in Anthropic tool).
    // If it's server-side, the first response will be end_turn.
    // If it requires client-side tool results, we fetch the page ourselves.
    for (let turn = 0; turn < 6; turn++) {
      const response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system: SYSTEM,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        tools: [{ type: "web_search_20250305", name: "web_search" } as any],
        messages,
      });

      if (response.stop_reason === "end_turn") {
        const text =
          response.content.find((b) => b.type === "text")?.text ?? "";
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) {
          return NextResponse.json(
            { error: "No JSON found in response" },
            { status: 500 }
          );
        }
        const job = JSON.parse(match[0]);
        return NextResponse.json(job);
      }

      if (response.stop_reason === "tool_use") {
        messages.push({ role: "assistant", content: response.content });

        const toolBlock = response.content.find(
          (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
        );
        if (!toolBlock) break;

        // Attempt to fetch the page ourselves as the tool result fallback
        let pageText = "";
        try {
          const pageRes = await fetch(url, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
              Accept: "text/html,application/xhtml+xml",
            },
            signal: AbortSignal.timeout(12000),
          });
          const html = await pageRes.text();
          pageText = html
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 6000);
        } catch {
          pageText = `Could not fetch the page directly. URL: ${url}`;
        }

        messages.push({
          role: "user",
          content: [
            {
              type: "tool_result",
              tool_use_id: toolBlock.id,
              content: pageText,
            },
          ],
        });
        continue;
      }

      break;
    }

    return NextResponse.json(
      { error: "Failed to parse job listing" },
      { status: 500 }
    );
  } catch (err) {
    console.error("parse-job error:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
