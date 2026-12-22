
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Display notification
  function notify(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  // READ: Retrieve students
  async function loadStudents() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Could not load students");
      }

      const data = await response.json();
      setStudents(data);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  // Reset form
  function resetForm() {
    setName("");
    setEmail("");
    setCourse("");
    setEditingId(null);
  }

  // CREATE and UPDATE
  async function saveStudent(event) {
    event.preventDefault();

    const isEditing = editingId !== null;

    const url = isEditing
      ? `${API_URL}?id=${editingId}`
      : API_URL;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          course: course.trim().toUpperCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save student");
      }

      notify(
        isEditing
          ? "Student updated successfully."
          : "Student registered successfully."
      );

      resetForm();
      await loadStudents();
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  // Fill form with selected student information
  function editStudent(student) {
    setEditingId(student.id);
    setName(student.name);
    setEmail(student.email);
    setCourse(
      student.course === "Not assigned"
        ? ""
        : student.course
    );

    setMessage("");

    document.getElementById("student-form")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  // DELETE: Remove student
  async function deleteStudent(student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}?id=${student.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete student");
      }

      if (editingId === student.id) {
        resetForm();
      }

      notify("Student deleted successfully.");
      await loadStudents();
    } catch (error) {
      notify(error.message, "error");
    }
  }

  // Search students
  const filteredStudents = students.filter((student) => {
    const keyword = search.trim().toLowerCase();

    return (
      student.name.toLowerCase().includes(keyword) ||
      student.email.toLowerCase().includes(keyword) ||
      (student.course || "").toLowerCase().includes(keyword)
    );
  });

  // Calculate dashboard statistics
  const totalCourses = new Set(
    students
      .map((student) => student.course)
      .filter((value) => value && value !== "Not assigned")
  ).size;

  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">
        <div className="nav-content">
          <div className="brand">
            <div className="brand-icon">S</div>
            <div>
              <h1>studenthub.</h1>
              <span>Student Management System</span>
            </div>
          </div>

          <span className="nav-tag">SSE3308</span>
        </div>
      </header>

      <main className="container">

        {/* Page heading */}
        <section className="page-heading">
          <span className="eyebrow">YOUR ACADEMIC WORKSPACE</span>
          <h2>Student management</h2>
          <p>Manage your student records in one place.</p>
        </section>

        {/* Dashboard statistics */}
        <section className="stats-grid">

          <div className="stat-card blue-card">
            <span>Total students</span>
            <strong>{students.length}</strong>
            <p>Registered students</p>
          </div>

          <div className="stat-card yellow-card">
            <span>Total courses</span>
            <strong>{totalCourses}</strong>
            <p>Unique assigned courses</p>
          </div>

        </section>

        {/* Notification */}
        {message && (
          <div
            className={`notification ${messageType}`}
            role="status"
          >
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        )}

        <div className="dashboard-grid">

          {/* Student registration form */}
          <section className="panel form-panel" id="student-form">

            <div className="panel-heading">
              <h3>
                {editingId !== null
                  ? "Edit student"
                  : "Register a student"}
              </h3>
              <p>
                {editingId !== null
                  ? "Update the student information."
                  : "Enter the student information below."}
              </p>
            </div>

            <form onSubmit={saveStudent}>

              <div className="form-group">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="course">Course code</label>
                <input
                  id="course"
                  type="text"
                  placeholder="e.g. SSE3308"
                  value={course}
                  onChange={(event) => setCourse(event.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Save changes"
                    : "+ Add student"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel editing
                </button>
              )}

            </form>
          </section>

          {/* Student directory */}
          <section className="panel directory-panel">

            <div className="directory-heading">
              <div className="panel-heading">
                <h3>Student directory</h3>
                <p>View and manage registered students.</p>
              </div>

              <span className="count-badge">
                {students.length} students
              </span>
            </div>

            <div className="search-box">
              <input
                type="search"
                aria-label="Search students"
                placeholder="Search name, email or course..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {loading ? (
              <div className="empty-state">
                Loading students...
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="empty-state">
                <h4>No students found</h4>
                <p>
                  {search
                    ? "Try a different search keyword."
                    : "Register a student to get started."}
                </p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="student-table">

                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id}>

                        <td>
                          <div className="student-info">
                            <div className="avatar">
                              {student.name.charAt(0).toUpperCase()}
                            </div>

                            <div className="student-details">
                              <strong>{student.name}</strong>
                              <span>{student.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="course-badge">
                            {student.course || "Not assigned"}
                          </span>
                        </td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="edit-button"
                              onClick={() => editStudent(student)}
                              disabled={saving}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-button"
                              onClick={() => deleteStudent(student)}
                              disabled={saving}
                            >
                              Delete
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

            <div className="table-footer">
              Showing {filteredStudents.length} of{" "}
              {students.length} students
            </div>

          </section>

        </div>
      </main>

      <footer className="footer">
        <strong>studenthub.</strong>
        <p>SSE3308 · Web Application Development · Week 11</p>
      </footer>

    </div>
  );
}

export default App;
