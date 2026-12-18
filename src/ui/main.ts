// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const addForm = document.querySelector("#add-form");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(addForm instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');

const addInput = addForm.querySelector("input");
if (!(addInput instanceof HTMLInputElement)) {
  throw new Error('ไม่พบช่องกรอกข้อมูลใน <form id="add-form">');
}

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const label = document.createElement("span");
    const statusText = item.borrowedBy === undefined ? "ว่าง" : `${item.borrowedBy}ยืม`;
    label.textContent = `${item.name} · ${statusText}`;

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.dataset.id = String(item.id);
    if (item.borrowedBy === undefined) {
      toggleButton.textContent = "ยืม";
      toggleButton.dataset.action = "borrow";
    } else {
      toggleButton.textContent = "คืน";
      toggleButton.dataset.action = "return";
    }

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "ลบ";
    removeButton.dataset.id = String(item.id);
    removeButton.dataset.action = "remove";

    li.append(label, toggleButton, removeButton);
    list.append(li);
  }
};

// ---------- CP6 event ----------
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, addInput.value);
    saveItems(items);
    render(items);
    addInput.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const rawId = button.dataset.id;
  const action = button.dataset.action;
  if (rawId === undefined || rawId === "" || action === undefined) return;

  const id = Number(rawId);
  if (Number.isNaN(id)) return;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");