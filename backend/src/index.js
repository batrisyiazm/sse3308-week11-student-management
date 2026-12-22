
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { students } from "./schema.js";

export default {
  async fetch(request, env) {
    const db = drizzle(env.DB);
    const url = new URL(request.url);

    try {
      // GET: Retrieve all students
      if (request.method === "GET") {
        const data = await db.select().from(students);

        return Response.json(data);
      }

      // POST: Add a new student
      if (request.method === "POST") {
        const data = await request.json();

        if (!data.name?.trim() ||
            !data.email?.trim() ||
            !data.course?.trim()) {
          return Response.json(
            { error: "Name, email and course are required" },
            { status: 400 }
          );
        }

        await db.insert(students).values({
          name: data.name.trim(),
          email: data.email.trim(),
          course: data.course.trim(),
        });

        return Response.json(
          { message: "Student added successfully" },
          { status: 201 }
        );
      }

      // PUT: Update an existing student
      if (request.method === "PUT") {
        const id = Number(url.searchParams.get("id"));
        const data = await request.json();

        if (!Number.isInteger(id) || id < 1) {
          return Response.json(
            { error: "A valid student ID is required" },
            { status: 400 }
          );
        }

        if (!data.name?.trim() ||
            !data.email?.trim() ||
            !data.course?.trim()) {
          return Response.json(
            { error: "Name, email and course are required" },
            { status: 400 }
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
          return Response.json(
            { error: "Student not found" },
            { status: 404 }
          );
        }

        return Response.json({
          message: "Student updated successfully",
        });
      }

      // DELETE: Remove a student
      if (request.method === "DELETE") {
        const id = Number(url.searchParams.get("id"));

        if (!Number.isInteger(id) || id < 1) {
          return Response.json(
            { error: "A valid student ID is required" },
            { status: 400 }
          );
        }

        const deleted = await db.delete(students)
          .where(eq(students.id, id))
          .returning();

        if (deleted.length === 0) {
          return Response.json(
            { error: "Student not found" },
            { status: 404 }
          );
        }

        return Response.json({
          message: "Student deleted successfully",
        });
      }

      return Response.json(
        { error: "Method not allowed" },
        { status: 405 }
      );

    } catch (error) {
      console.error(error);

      return Response.json(
        { error: "Something went wrong" },
        { status: 500 }
      );
    }
  },
};
