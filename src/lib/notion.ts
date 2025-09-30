const NOTION_API_URL = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";

function getAuthHeaders() {
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    throw new Error(
      "Missing NOTION_TOKEN environment variable. Add it to your environment or .env file."
    );
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "Notion-Version": NOTION_VERSION
  };
}

export interface NotionDatabaseSummary {
  id: string;
  title: string;
  description?: string;
}

export async function listDatabases(): Promise<NotionDatabaseSummary[]> {
  const response = await fetch(`${NOTION_API_URL}/search`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      filter: {
        property: "object",
        value: "database"
      },
      sort: {
        direction: "ascending",
        timestamp: "last_edited_time"
      }
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to load databases: ${response.status} ${error}`);
  }

  const payload = await response.json();
  return (payload?.results ?? []).map((db: any) => ({
    id: db.id,
    title:
      db.title?.[0]?.plain_text ||
      db.properties?.title?.name ||
      db.parent?.page_id ||
      "Untitled database",
    description: db.description?.[0]?.plain_text
  }));
}

export interface CreateDatabaseEntryParams {
  databaseId: string;
  name: string;
  description?: string;
}

export async function createDatabaseEntry({
  databaseId,
  name,
  description
}: CreateDatabaseEntryParams) {
  const response = await fetch(`${NOTION_API_URL}/pages`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties: {
        Name: {
          title: [
            {
              text: {
                content: name
              }
            }
          ]
        },
        ...(description
          ? {
              Description: {
                rich_text: [
                  {
                    text: {
                      content: description
                    }
                  }
                ]
              }
            }
          : {})
      }
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create page: ${response.status} ${error}`);
  }

  return response.json();
}
