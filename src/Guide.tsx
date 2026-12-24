import { useState } from "react";
import katex from "katex";
import "katex/dist/katex.css";
import { chapters } from "./theory";
import { useText, Capture } from "./ui";
export function Guide() {
  const { de } = useText();
  const [index, select] = useState(0);
  const lang = de ? 0 : 1,
    { title, body } = chapters[index];
  return (
    <>
      <div className="contents">
        {chapters.map((c, i) => (
          <button key={i} aria-pressed={i === index} onClick={() => select(i)}>
            {i + 1}. {c.title[lang]}
          </button>
        ))}
      </div>
      <article className="panel">
        <h3>
          {title[lang]}
          <Capture title={title[lang]} />
        </h3>
        {body.map((text, k) =>
          typeof text === "string" ? (
            <div
              key={k}
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(text, { displayMode: true }),
              }}
            />
          ) : (
            <p key={k}>{text[lang]}</p>
          ),
        )}
      </article>
    </>
  );
}
