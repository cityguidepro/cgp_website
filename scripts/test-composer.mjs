import { Window } from "happy-dom";
import assert from "node:assert/strict";
import React, { act } from "react";
const win = new Window();
Object.assign(globalThis, {
  React,
  window: win,
  document: win.document,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const { createRoot } = await import("react-dom/client");
const { default: Composer } =
  await import("../src/shared/components/PostComposer.tsx");
const { admitted } = await import("../src/access/operator.ts");
assert(admitted({ id: 23, role: "cgp-operator" }));
assert(!admitted({ id: 2 }));
assert(admitted({ id: 1, role: "super-admin" }));
const root = createRoot(
  document.body.appendChild(document.createElement("div")),
);
const query = (s) => document.querySelector(s);
const accounts = [1, 2].map((user_id) => ({
  user_id,
  nickname: "n" + user_id,
  domain: "d" + user_id,
  location: "region" + user_id,
  default_topic: "topic" + user_id,
  default_kind: user_id === 1 ? "post" : "pal",
  permission: user_id === 1 ? "editor" : "publisher",
}));
let post;
const props = {
  t: (s) => s,
  styles: {},
  official: {
    selected: 1,
    accounts,
    categories: [{ id: 7, cate_name: "test" }],
  },
  submit: async (p) => {
    post = p;
  },
  upload: async (file, id) => {
    assert.equal(id, 2);
    return "attachment";
  },
};
await act(async () => root.render(React.createElement(Composer, props)));
assert.equal(query("select").value, "1");
assert(!query('button[value="publish"]'));
function input(selector, value) {
  const el = query(selector);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(
    el,
    value,
  );
  el.dispatchEvent(
    new win.Event(el.tagName === "SELECT" ? "change" : "input", {
      bubbles: true,
    }),
  );
}
await act(async () => {
  input('input[maxlength="80"]', "title");
  input("textarea", "content");
  const file = query("input[type=file]");
  Object.defineProperty(file, "files", {
    value: [new File(["123"], "test.png", { type: "image/png" })],
  });
  file.dispatchEvent(new win.Event("change", { bubbles: true }));
});
await act(async () => input("select", "2"));
assert(query('button[value="publish"]'));
assert.equal(query('input[maxlength="40"]').value, "topic2");
assert.equal(query('input[maxlength="120"]').value, "region2");
await act(async () =>
  Array.from(document.querySelectorAll("button"))
    .find((el) => el.textContent === "预览")
    .click(),
);
assert(query("article").textContent.includes("content"));
assert(query("article img"));
for (const mode of ["draft", "publish"]) {
  await act(async () =>
    query("form").dispatchEvent(
      new win.SubmitEvent("submit", {
        bubbles: true,
        cancelable: true,
        submitter: query("button[value=" + mode + "]"),
      }),
    ),
  );
  assert.equal(post.article_title, "title");
  assert.equal(post.article_content, "<p>content</p>");
  assert.equal(post.official_id, 2);
  assert.equal(post.content_kind, "pal");
  assert.deepEqual(post.media_ids, ["attachment"]);
  assert.equal(post.is_publish, Number(mode === "publish"));
}
await act(async () => root.unmount());
console.log(
  "PASS operator access, identity switching, defaults, media, preview, draft, publish",
);
