"use client";

import { useRef, useState } from "react";
import { useVisit } from "./Visit";
import { collections, pieces, site } from "@/lib/site";

const items = [...collections, ...pieces.map((p) => p.name)];
const times = ["Morning", "Afternoon", "Evening"];
// The visitor's own calendar day as YYYY-MM-DD.
const localDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function Booking() {
  const { picked, toggle } = useVisit();
  const [errors, setErrors] = useState({});
  const form = useRef(null);

  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(form.current);
    const name = data.get("name").trim();
    const day = data.get("day");
    const found = {};
    if (!name) found.name = "Enter your name so the store knows who is coming.";
    if (!day) found.day = "Choose the day you would like to visit.";
    else if (day < localDay(new Date())) found.day = "That day has passed. Choose today or later.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current.elements[first].focus();
      return;
    }
    const date = new Date(`${day}T12:00:00`).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const message = [
      `Hello ${site.name}, I would like to visit the store.`,
      `Name: ${name}`,
      `Day: ${date}, ${data.get("time").toLowerCase()}`,
      picked.length ? `I would like to see: ${picked.join(", ")}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  };

  return (
    <form ref={form} className="booking-form" onSubmit={submit} noValidate>
      <fieldset>
        <legend>What would you like to see?</legend>
        <div className="choices">
          {items.map((item) => (
            <label key={item} className="choice">
              <input type="checkbox" checked={picked.includes(item)} onChange={() => toggle(item)} />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="fields">
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {errors.name && <p className="error" id="name-error">{errors.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="day">Day</label>
          <input id="day" name="day" type="date" required aria-invalid={!!errors.day} aria-describedby={errors.day ? "day-error" : undefined} />
          {errors.day && <p className="error" id="day-error">{errors.day}</p>}
        </div>
      </div>
      <fieldset>
        <legend>Time of day</legend>
        <div className="choices">
          {times.map((t, i) => (
            <label key={t} className="choice">
              <input type="radio" name="time" value={t} defaultChecked={i === 0} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button className="button button-dark" type="submit">Book a store visit</button>
      <p className="form-note">This opens WhatsApp with your request written out, ready to send.</p>
    </form>
  );
}
