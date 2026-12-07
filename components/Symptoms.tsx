"use client";

import { useState } from "react";

const plantSymptoms = [
  { id: "yellow", label: "黄叶", text: "先摸土。土还湿就停浇；土干、叶尖焦，再浇，并看是不是晒狠了。" },
  { id: "spot", label: "斑点", text: "别对着叶子淋。把最重的几片摘掉，让它通风。" },
  { id: "bug", label: "有虫", text: "先把这盆和其他的分开。叶背用湿布擦，擦不干净再考虑用药。" },
  { id: "limp", label: "发软", text: "多肉发软先停水、通风。别的植物发软同时土很干，再浇。" },
];

const fishSymptoms = [
  { id: "skip", label: "不吃", text: "停喂一顿。饵料还浮在水面就捞掉。" },
  { id: "gasp", label: "浮头", text: "先看是不是太热。少喂，让水面动起来。" },
];

export function Symptoms({ kind, problem }: { kind: "plant" | "fish"; problem: string }) {
  const items = kind === "fish" ? fishSymptoms : plantSymptoms;
  const [current, setCurrent] = useState(items[0].id);
  const chosen = items.find((item) => item.id === current) ?? items[0];
  return (
    <section className="panel">
      <h2>这盆不舒服</h2>
      <p className="hint">{problem}</p>
      <div className="pills">
        {items.map((item) => (
          <button className={item.id === current ? "chip on" : "chip"} key={item.id} type="button" onClick={() => setCurrent(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <p>{chosen.text}</p>
    </section>
  );
}
