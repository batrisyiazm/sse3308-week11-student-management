
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { students } from "./schema.js";

const allowedOrigins = [
  "https://studenthub-week11.pages.dev",
  "http://localhost:5173",
];

export default {
  async fetch(request, env) {
    const db = drizzle(env.DB);
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    // CORS configuration
    const corsHeaders = {
      "Access-Control-Allow-Methods":
        "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };

    if (allowedOrigins.includes(origin)) {
      corsHeaders["Access-Control-Allow-Origin"] = origin;
    }

    // Helper for JSON responses
    const json = (data, status = 200) => {
      return Response.json(data, {
        status,
        headers: corsHeaders,
      });
    };

    // Handle browser preflight requests
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    try {
      // GET: Retrieve all students
      if (request.method === "GET") {
        const data = await db.select().from(students);

        return json(data);
      }

      // POST: Add a new student
      if (request.method === "POST") {
        const data = await request.json();

        if (
          typeof data?.name !== "string" ||
          typeof data?.email !== "string" ||
          typeof data?.course !== "string" ||
          !data.name.trim() ||
          !data.email.trim() ||
          !data.course.trim()
        ) {
          return json(
            { error: "Name, email and course are required" },
            400
          );
        }

        await db.insert(students).values({
          name: data.name.trim(),
          email: data.email.trim(),
          course: data.course.trim(),
        });

        return json(
          { message: "Student added successfully" },
          201
        );
      }

      // PUT: Update an existing student
      if (request.method === "PUT") {
        const id = Number(url.searchParams.get("id"));
        const data = await request.json();

        if (!Number.isInteger(id) || id < 1) {
          return json(
            { error: "A valid student ID is required" },
            400
          );
        }

        if (
          typeof data?.name !== "string" ||
          typeof data?.email !== "string" ||
          typeof data?.course !== "string" ||
          !data.name.trim() ||
          !data.email.trim() ||
          !data.course.trim()
        ) {
          return json(
            { error: "Name, email and course are required" },
            400
          );
        }

        const updated = await db.update(students)
          .set({
            name: data.name.trim(),
            email: data.email.trim(),
            course: data.course.trim(),
          })
          .where(eq(students.id, id))
          .returning();

        if (updated.length === 0) {
          return json(
            { error: "Student not found" },
            404
          );
        }

        return json({
          message: "Student updated successfully",
        });
      }

      // DELETE: Remove a student
      if (request.method === "DELETE") {
        const id = Number(url.searchParams.get("id"));

        if (!Number.isInteger(id) || id < 1) {
          return json(
            { error: "A valid student ID is required" },
            400
          );
        }

        const deleted = await db.delete(students)
          .where(eq(students.id, id))
          .returning();

        if (deleted.length === 0) {
          return json(
            { error: "Student not found" },
            404
          );
        }

        return json({
          message: "Student deleted successfully",
        });
      }

      return json(
        { error: "Method not allowed" },
        405
      );

    } catch (error) {
      console.error(error);

      if (error instanceof SyntaxError) {
        return json({ error: "Invalid JSON request" }, 400);
      }

      return json(
        { error: "Something went wrong" },
        500
      );
    }
  },
};
