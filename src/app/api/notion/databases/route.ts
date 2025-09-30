import { NextResponse } from "next/server";
import { createDatabaseEntry, listDatabases } from "@/lib/notion";

export async function GET() {
  try {
    const databases = await listDatabases();
    return NextResponse.json({ databases });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load Notion databases"
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { databaseId, name, description } = body ?? {};

    if (!databaseId || !name) {
      return NextResponse.json(
        { error: "Both databaseId and name are required" },
        { status: 400 }
      );
    }

    const entry = await createDatabaseEntry({ databaseId, name, description });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create Notion page"
      },
      { status: 500 }
    );
  }
}
