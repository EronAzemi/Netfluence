"use client";

import { supabase } from "../lib/supabaseClient";
import { useEffect, useState } from "react";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Task = {
  id?: string;
  title: string;
  description: string;
  client: string;
  day: string;
  time: string;
  color: string;
  status: string;
};

type Note = {
  id: string;
  text: string;
};

export default function Home() {
  const [timeNow, setTimeNow] = useState("");
  const [date, setDate] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteInput, setNoteInput] = useState("");

  const [showNotes, setShowNotes] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const [role, setRole] = useState("");

  // 🔥 ADD TASK STATES
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [client, setClient] = useState("");
  const [day, setDay] = useState("Mon");
  const [time, setTime] = useState("");
  const [color, setColor] = useState("#B39DDB");

  // 🔥 FETCH TASKS
  const fetchTasks = async () => {
    const { data } = await supabase.from("tasks").select("*");
    setTasks(data || []);
  };

  // 🔥 FETCH NOTES
  const fetchNotes = async () => {
    const { data } = await supabase.from("notes").select("*");
    setNotes(data || []);
  };

  // ➕ ADD NOTE
  const addNote = async () => {
    if (!noteInput) return;

    const { error } = await supabase
      .from("notes")
      .insert([{ text: noteInput }]);

    if (error) {
      alert(error.message);
      return;
    }

    setNoteInput("");
    fetchNotes();
  };

  // ❌ DELETE NOTE
  const deleteNote = async (id: string) => {
    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchNotes();
  };

  // ➕ ADD TASK
  const addTask = async () => {
    if (!title) return;

    const { error } = await supabase.from("tasks").insert([
      {
        title,
        description,
        client,
        day,
        time,
        color,
        status: "todo",
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setShowModal(false);
    setTitle("");
    setDescription("");
    setClient("");
    setTime("");

    fetchTasks();
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setTimeNow(now.toLocaleTimeString());
      setDate(now.toDateString());
    }, 1000);

    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        window.location.replace("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (data) setRole(data.role);
    };

    init();
    fetchTasks();
    fetchNotes();

    return () => clearInterval(interval);
  }, []);

  // 🔥 RESPONSIVE
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsMobile(true);
        setShowNotes(false);
      } else {
        setIsMobile(false);
        setShowNotes(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.clear();
    window.location.replace("/login");
  };

  return (
    <main style={{ background: "#f6f7fb", minHeight: "100vh" }}>
      
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", padding: 20 }}>
        <h1>{date}</h1>

        <div style={{ textAlign: "right" }}>
          <h2>{timeNow}</h2>
          <div>Role: {role}</div>

          <button
            onClick={handleLogout}
            style={{
              background: "red",
              color: "white",
              borderRadius: 10,
              padding: "5px 10px",
              border: "none",
              marginTop: 5,
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* ADD TASK BUTTON */}
      {role === "admin" && (
        <div style={{ paddingLeft: 20 }}>
          <button
            onClick={() => setShowModal(true)}
            style={{
              background: "#000",
              color: "white",
              padding: "10px 15px",
              borderRadius: 10,
              border: "none",
              marginBottom: 10,
            }}
          >
            + Add Task
          </button>
        </div>
      )}

      {/* MOBILE NOTES BUTTON */}
      {isMobile && (
        <div style={{ paddingLeft: 20 }}>
          <button
            onClick={() => setShowNotes(true)}
            style={{
              background: "#111",
              color: "white",
              padding: "8px 15px",
              borderRadius: 10,
              border: "none",
              marginBottom: 10,
            }}
          >
            📝 Notes
          </button>
        </div>
      )}

      {/* CALENDAR */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 20,
          padding: 20,
          marginRight: isMobile ? 0 : 320,
        }}
      >
        {days.map((d) => (
          <div
            key={d}
            style={{
              background: "white",
              borderRadius: 20,
              padding: 15,
              minHeight: 200,
              boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
            }}
          >
            <h3>{d}</h3>

            {tasks
              .filter((t) => t.day === d)
              .map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: t.color || "#B39DDB",
                    marginTop: 10,
                    padding: 10,
                    borderRadius: 12,
                  }}
                >
                  <b>{t.time} - {t.title}</b>
                  <div>{t.description}</div>
                  <div style={{ fontSize: 12 }}>
                    Client: {t.client}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>

      {/* NOTES */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: isMobile ? (showNotes ? 0 : "-320px") : 0,
          width: 320,
          height: "100%",
          background: "#111",
          color: "white",
          padding: 20,
          transition: "0.3s",
          zIndex: 1000,
        }}
      >
        <h3>📝 Notes</h3>

        {isMobile && (
          <button onClick={() => setShowNotes(false)}>Close</button>
        )}

        <input
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          placeholder="Write note..."
          style={{ width: "100%", marginTop: 10 }}
        />

        <button onClick={addNote} style={{ marginTop: 10 }}>
          Add
        </button>

        {notes.map((n) => (
          <div
            key={n.id}
            style={{
              marginTop: 15,
              background: "#222",
              padding: 10,
              borderRadius: 10,
            }}
          >
            {n.text}

            <button
              onClick={() => deleteNote(n.id)}
              style={{
                marginTop: 5,
                background: "green",
                color: "white",
                border: "none",
                padding: "3px 8px",
                borderRadius: 6,
              }}
            >
              Done
            </button>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              background: "white",
              padding: 20,
              borderRadius: 15,
              width: 300,
              margin: "100px auto",
            }}
          >
            <h3>Add Task</h3>

            <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <input placeholder="Client" value={client} onChange={(e) => setClient(e.target.value)} />
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />

            <select value={day} onChange={(e) => setDay(e.target.value)}>
              {days.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>

            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />

            <button onClick={addTask}>Save</button>
            <button onClick={() => setShowModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </main>
  );
}