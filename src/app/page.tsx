"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DatabaseOption {
  id: string;
  title: string;
  description?: string;
}

interface ApiError {
  error: string;
}

export default function Home() {
  const [databases, setDatabases] = useState<DatabaseOption[]>([]);
  const [selectedDatabaseId, setSelectedDatabaseId] = useState<string>("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loadingDatabases, setLoadingDatabases] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    async function fetchDatabases() {
      setLoadingDatabases(true);
      setErrorMessage("");
      try {
        const response = await fetch("/api/notion/databases");
        const payload = (await response.json()) as { databases?: DatabaseOption[] } & ApiError;
        if (!response.ok) {
          throw new Error(payload.error || "Unable to load databases");
        }
        setDatabases(payload.databases ?? []);
      } catch (error) {
        console.error(error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "We couldn't load your Notion databases."
        );
      } finally {
        setLoadingDatabases(false);
      }
    }

    fetchDatabases();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedDatabaseId) {
      setErrorMessage("Select a database before adding a new row.");
      return;
    }

    if (!name.trim()) {
      setErrorMessage("A name is required.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/notion/databases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          databaseId: selectedDatabaseId,
          name: name.trim(),
          description: description.trim() || undefined
        })
      });

      const payload = (await response.json()) as ApiError;
      if (!response.ok) {
        throw new Error(payload.error || "Unable to create a new row.");
      }

      setName("");
      setDescription("");
      setSuccessMessage("Notion entry created successfully.");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create a new row."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Notion workspace helper
        </h1>
        <p className="text-muted-foreground">
          Connect with your Notion integration, choose a database, and add rows
          without leaving this page.
        </p>
      </section>

      <section className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="space-y-2">
          <Label htmlFor="database">Select a database</Label>
          <Select
            value={selectedDatabaseId}
            onValueChange={(value) => {
              setSelectedDatabaseId(value);
              setSuccessMessage("");
              setErrorMessage("");
            }}
            disabled={loadingDatabases}
          >
            <SelectTrigger id="database" aria-label="Select a Notion database">
              <SelectValue placeholder={
                loadingDatabases ? "Loading databases…" : "Choose a database"
              } />
            </SelectTrigger>
            <SelectContent>
              {databases.length === 0 ? (
                <SelectItem disabled value="empty">
                  {loadingDatabases
                    ? "Loading databases…"
                    : "No databases available"}
                </SelectItem>
              ) : (
                databases.map((database) => (
                  <SelectItem key={database.id} value={database.id}>
                    {database.title}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {selectedDatabaseId && (
            <p className="text-xs text-muted-foreground">
              The selected database must contain a <span className="font-medium">Name</span>{" "}
              title property and an optional <span className="font-medium">Description</span> rich text property.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-lg border bg-card p-6 shadow-sm">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Example row"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!selectedDatabaseId || submitting}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              placeholder="Optional details"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={!selectedDatabaseId || submitting}
            />
          </div>

          <Button
            type="submit"
            disabled={!selectedDatabaseId || submitting}
            className="w-full sm:w-auto"
          >
            {submitting ? "Adding row…" : "Add row"}
          </Button>
        </form>

        {(errorMessage || successMessage) && (
          <div className="mt-4 rounded-md border px-4 py-3 text-sm">
            {errorMessage ? (
              <p className="text-destructive">{errorMessage}</p>
            ) : (
              <p className="text-emerald-600">{successMessage}</p>
            )}
          </div>
        )}
      </section>

      <section className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        <h2 className="mb-2 text-base font-semibold text-foreground">
          Getting started
        </h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Create a Notion internal integration and copy its secret.</li>
          <li>
            Share the databases you want to access with the integration from
            Notion.
          </li>
          <li>
            Add the secret as <code className="rounded bg-muted px-1">NOTION_TOKEN</code> in a
            <code className="rounded bg-muted px-1">.env.local</code> file.
          </li>
          <li>Restart the dev server and refresh this page.</li>
        </ol>
      </section>
    </main>
  );
}
