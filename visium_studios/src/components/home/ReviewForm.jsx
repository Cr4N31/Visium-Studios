import { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";

export default function ReviewForm({ open, onClose }) {
  const dialogRef = useRef(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      await emailjs.send(
        "service_dngp5p9",
        "template_7l9xkee",
        {
          name: data.get("name"),
          email: data.get("email"),
          company: "",
          project: "Free review",
          services: "Free review",
          budget: "",
          deadline: "",
          details: `Website: ${data.get("website")}`,
        },
        "Z0kwV0vRdbvJqqVZ0",
      );
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  function close() {
    onClose();
    setStatus("idle");
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      className="fixed inset-0 m-auto w-[min(92vw,440px)] rounded-3xl border border-white/20 bg-[#19191b] p-7 text-[#f4f4f0] backdrop:bg-black/70"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 className="text-2xl">Get a free review</h2>
        <button type="button" onClick={() => dialogRef.current.close()} className="rounded-full border border-white/25 px-3 py-1" aria-label="Close review form">×</button>
      </div>
      {status === "sent" ? (
        <p role="status">Thanks. Your review request has been sent.</p>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          {[
            ["name", "Name", "text", "name"],
            ["email", "Email", "email", "email"],
            ["website", "Website link", "url", "url"],
          ].map(([name, label, type, autoComplete]) => (
            <label key={name} className="grid gap-1.5 text-base text-[#d6d6d2]">
              {label}
              <input required name={name} type={type} autoComplete={autoComplete}
                placeholder={name === "website" ? "https://example.com" : undefined}
                className="rounded-xl border border-white/25 bg-[#111113] px-4 py-3 text-white outline-offset-2" />
            </label>
          ))}
          {status === "error" && <p role="alert">Couldn’t send your request. Please try again.</p>}
          <button disabled={status === "sending"} className="rounded-full bg-[#f4f4f0] px-5 py-3 text-[#0a0a0a] disabled:opacity-60">
            {status === "sending" ? "Sending…" : "Request review"}
          </button>
        </form>
      )}
    </dialog>
  );
}
