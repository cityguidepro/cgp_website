import { useEffect, useState } from "react";

type Policy = { posting: boolean; commenting: boolean; review: boolean };
type Item = {
  id: number;
  title: string;
  body: string;
  state: number;
  nickname: string;
  account_type: string;
};
type Result = { policy: Policy; items: Item[] };
const states: Record<number, string> = {
  0: "草稿",
  1: "公开",
  2: "待审",
  3: "隐藏",
  9: "已删除",
};
const sources: Record<string, string> = {
  guest: "游客",
  personal: "注册用户",
  official: "官方账号",
};
export function CommunityReview({
  request,
}: {
  request: <T>(body: Record<string, unknown>) => Promise<T>;
}) {
  const [scope, setScope] = useState("posts");
  const [source, setSource] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result>();
  const [edit, setEdit] = useState<Item>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(operation = "list", params: Record<string, unknown> = {}) {
    setBusy(true);
    setError("");
    try {
      const data = await request<Result>({
        action: "moderate",
        operation,
        page,
        scope,
        source: source || null,
        ...params,
      });
      setResult(data);
      setEdit(undefined);
    } catch (e) {
      setError((e as Error).message);
      setResult(undefined);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void run();
  }, [scope, source, page]);
  return (
    <details>
      <summary>全站审核与访客设置</summary>
      {error && <p role="alert">{error}</p>}
      <fieldset disabled={busy}>
        {result &&
          (["posting", "commenting", "review"] as const).map((key, i) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={!!result.policy[key]}
                onChange={(e) =>
                  run("policy", { ...result.policy, [key]: e.target.checked })
                }
              />
              {["允许访客发帖", "允许访客评论", "访客发布和编辑后需审核"][i]}
            </label>
          ))}
        <nav>
          <select
            value={scope}
            onChange={(e) => {
              setPage(1);
              setScope(e.target.value);
            }}
          >
            <option value="posts">帖子</option>
            <option value="comments">评论</option>
          </select>
          <select
            value={source}
            onChange={(e) => {
              setPage(1);
              setSource(e.target.value);
            }}
          >
            <option value="">全部来源</option>
            {Object.entries(sources).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <button onClick={() => run()}>刷新</button>
        </nav>
        {result?.items.map((item) => (
          <article key={item.id}>
            <h3>
              #{item.id} ·{" "}
              {scope === "posts" ? item.title : "回复帖子 #" + item.title} ·{" "}
              {states[item.state]}
            </h3>
            <small>
              {sources[item.account_type]} · {item.nickname}
            </small>
            {edit?.id === item.id ? (
              <div>
                {scope === "posts" && (
                  <input
                    aria-label="标题"
                    value={edit.title}
                    onChange={(e) =>
                      setEdit({ ...edit, title: e.target.value })
                    }
                  />
                )}
                <textarea
                  aria-label="正文"
                  rows={5}
                  value={edit.body}
                  onChange={(e) => setEdit({ ...edit, body: e.target.value })}
                />
                <button
                  onClick={() =>
                    run("edit", {
                      id: item.id,
                      title: edit.title,
                      text: edit.body,
                    })
                  }
                >
                  保存纯文本
                </button>
                <button onClick={() => setEdit(undefined)}>取消</button>
              </div>
            ) : (
              <>
                <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                  {item.body}
                </p>
                <nav>
                  <button onClick={() => setEdit(item)}>编辑</button>
                  {[1, 3, 9]
                    .filter((n) => n !== item.state)
                    .map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          if (status !== 9 || confirm("确认删除这条内容？"))
                            void run("status", { id: item.id, status });
                        }}
                      >
                        {status === 1
                          ? item.state === 2
                            ? "审核通过"
                            : "恢复公开"
                          : status === 9
                            ? "删除"
                            : "隐藏"}
                      </button>
                    ))}
                </nav>
              </>
            )}
          </article>
        ))}
        <nav>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            上一页
          </button>
          {page}
          <button
            disabled={result?.items.length !== 25}
            onClick={() => setPage(page + 1)}
          >
            下一页
          </button>
        </nav>
      </fieldset>
    </details>
  );
}
