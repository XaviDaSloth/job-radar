function textValue(value, fallback = "") {
  if (value === null || value === undefined) return fallback;
  if (Array.isArray(value)) return value.map((item) => textValue(item)).join(", ");
  if (typeof value === "object") {
    if ("value" in value) return textValue(value.value, fallback);
    if ("name" in value) return textValue(value.name, fallback);
    return fallback;
  }
  return String(value);
}

function numberValue(value) {
  const raw = textValue(value, "0").replace("%", "");
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function GET() {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_NAME || "Jobs";

  if (!token || !baseId) {
    return Response.json(
      { error: "Missing AIRTABLE_TOKEN or AIRTABLE_BASE_ID in .env.local" },
      { status: 500 },
    );
  }

  try {
    let allRecords = [];
    let offset = null;

    do {
      const url = new URL(
        `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}`,
      );
      url.searchParams.set("pageSize", "100");
      url.searchParams.set("sort[0][field]", "Date Added");
      url.searchParams.set("sort[0][direction]", "desc");
      if (offset) url.searchParams.set("offset", offset);

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (!res.ok) {
        const text = await res.text();
        return Response.json(
          { error: `Airtable error: ${text}` },
          { status: res.status },
        );
      }

      const data = await res.json();
      allRecords = allRecords.concat(data.records || []);
      offset = data.offset || null;
    } while (offset);

    const jobs = allRecords.map((r) => {
      const overallMatch = numberValue(r.fields["Overall Match"]);
      const atsMatch = numberValue(r.fields["ATS Match"]);
      const recommendation = textValue(r.fields.Recommendation);

      return {
        id: r.id,
        title: textValue(r.fields["Job Title"], "Untitled"),
        company: textValue(r.fields.Company, "Unknown"),
        url: textValue(r.fields["Job URL"], "#"),
        tags: textValue(r.fields.Status),
        is_match:
          overallMatch >= 70 ||
          atsMatch >= 70 ||
          ["apply", "strong match", "high"].includes(recommendation.toLowerCase()),
        reason:
          textValue(r.fields["Why It Matches"]) ||
          textValue(r.fields["Cover Letter Angle"]) ||
          textValue(r.fields["Job Description Summary (AI)"]) ||
          "",
        created_at: textValue(r.fields["Date Added"]),
        location: textValue(r.fields.Location),
        salary: textValue(r.fields.Salary),
        overall_match: overallMatch,
        ats_match: atsMatch,
        recommendation,
        interview_chance: textValue(r.fields["Interview Chance"]),
      };
    });

    return Response.json({ jobs });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
