"use client";
import {CommunityReview} from "./CommunityReview";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FilterBar, EmptyState } from "../shared/cgp/Admin";
import {
  CgpButton,
  CgpInput,
  CgpNativeSelect,
  CgpTextarea,
} from "../shared/cgp/controls";
import { toast } from "@payloadcms/ui";
import PostComposer, {
  publicationTypes,
  type Identity,
  type Initial,
} from "../shared/components/PostComposer";
import styles from "./OfficialPanel.module.css";

const statuses = { active: "启用", inactive: "停用", archived: "已归档" };
type Account = Identity & {
  status: keyof typeof statuses;
  avatar?: string;
  cover?: string;
  introduction?: string;
  category: string;
};
type Post = {
  id: number;
  user_id: number;
  article_title: string;
  content_kind: string;
  post_status: number;
  operator_id: string;
};
type Overview = {
  accounts: Account[];
  manager: boolean;
  actor: string;
  operators?: { id: string; email: string }[];
  posts: Post[];
  categories: { id: number; cate_name: string }[];
};
type Details = {
  activity: {
    id: number;
    operator_id: string;
    article_id?: number;
    action: string;
    created_at: number;
  }[];
  permissions: { operator_id: string; permission: string }[];
};
type Panel = "official" | "posts" | "detail" | "compose" | "profile";
const fields = [
  ["nickname", "名称", 40],
  ["domain", "用户名", 40],
  ["avatar", "头像 HTTPS 地址", 120],
  ["cover", "封面 HTTPS 地址", 512],
  ["category", "账号分类", 60],
  ["default_topic", "默认主题标签", 40],
  ["location", "默认地区", 120],
] as const;
async function request<T>(
  body: Record<string, unknown> | FormData,
): Promise<T> {
  const res = await fetch("/api/official", {
    method: "POST",
    ...(body instanceof FormData
      ? { body }
      : {
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json" },
        }),
  });
  const result = await res
    .json()
    .catch(() => ({ msg: "请求失败，请检查附件大小或服务状态" }));
  if (!res.ok || result.code !== 0) throw Error(result.msg || "操作失败");
  return result.data;
}
function restore(
  raw: Omit<Initial, "media"> & {
    media: (NonNullable<Initial["media"]>[number] & { mime_type: string })[];
  },
): Initial {
  const decode = (x: unknown) => (typeof x === "string" ? JSON.parse(x) : x);
  return {
    ...raw,
    article_content: raw.article_content
      ?.replace(/<\/p>\s*<p>/g, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&gt;/g, ">")
      .replace(/&lt;/g, "<")
      .replace(/&amp;/g, "&"),
    property_details: decode(raw.property_details),
    contact_languages: decode(raw.contact_languages),
    media: raw.media.map((m) => ({
      ...m,
      type: m.mime_type.startsWith("video/") ? "video" : "image",
    })),
  };
}
export default function OfficialPanel({
  start,
}: {
  start: "official" | "posts";
}) {
  const router = useRouter();
  const [page, setPage] = useState<Panel>(start);
  const [data, setData] = useState<Overview>();
  const [detail, setDetail] = useState<Details>();
  const [id, setId] = useState(0);
  const [initial, setInitial] = useState<Initial>();
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = data?.accounts.find((a) => a.user_id === id);
  const manager = data?.manager;
  const active = data?.accounts.filter((a) => a.status === "active") || [];
  function go(next: Panel, uid = 0) {
    if ((next === "posts" || next === "official") && next !== start) {
      router.push("/admin?panel=" + next);
      return;
    }
    setPage(next);
    setId(uid);
    setFilter("");
    setQ("");
    setError("");
    setInitial(undefined);
  }
  async function task(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "操作失败");
    } finally {
      setBusy(false);
    }
  }
  async function load() {
    setData(await request<Overview>({ action: "list" }));
  }
  useEffect(() => {
    void task(load);
  }, []);
  async function open(uid: number) {
    const info = await request<Details>({ action: "detail", official_id: uid });
    go("detail", uid);
    setDetail(info);
  }
  function change(action: string, values: Record<string, unknown> = {}) {
    void task(async () => {
      const saved = await request<{ user_id: number }>({
        ...values,
        action,
        official_id: id,
      });
      await load();
      await open(saved.user_id);
      toast.success("已保存");
    });
  }
  function form(e: FormEvent<HTMLFormElement>, action: string) {
    e.preventDefault();
    change(action, Object.fromEntries(new FormData(e.currentTarget)));
  }
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  const accounts =
    data?.accounts.filter(
      (a) =>
        (!filter || filter === a.status) &&
        match([a.nickname, a.domain, a.category].join(" ")),
    ) || [];
  const posts =
    data?.posts.filter(
      (p) =>
        (!filter || filter === String(p.post_status)) &&
        match(
          p.article_title +
            " " +
            data.accounts.find((a) => a.user_id === p.user_id)?.nickname,
        ),
    ) || [];
  const compose = (uid = 0) => go("compose", uid);
  return (
    <section className={styles.panel} aria-busy={busy}>
      <header>
        <h2>
          {
            {
              official: "官方账号 · Official Accounts",
              posts: "帖子管理",
              profile: id ? "编辑官方账号" : "创建官方账号",
              detail: selected?.nickname,
              compose: initial?.id ? "编辑帖子" : "创建帖子",
            }[page]
          }
        </h2>
        {data && !busy && (
          <>
            {page === "official" && manager && (
              <CgpButton variant="primary" onClick={() => go("profile")}>
                创建官方账号
              </CgpButton>
            )}
            {page === "posts" && (
              <CgpButton
                variant="primary"
                disabled={!active.length}
                onClick={() => compose()}
              >
                创建帖子
              </CgpButton>
            )}
            {page !== "official" && page !== "posts" && (
              <CgpButton variant="secondary" onClick={() => go(start)}>
                返回列表
              </CgpButton>
            )}
          </>
        )}
      </header>
      {busy && <p role="status">处理中…</p>}
      {error && (
        <p role="alert">
          {error}{" "}
          <CgpButton variant="secondary" onClick={() => task(load)}>
            刷新
          </CgpButton>
        </p>
      )}
      {data && (
        <fieldset disabled={busy}>
          {(page === "official" || page === "posts") && (
            <FilterBar
              onClear={() => {
                setQ("");
                setFilter("");
              }}
            >
              <CgpInput
                type="search"
                aria-label="搜索"
                placeholder={
                  page === "official"
                    ? "搜索名称、用户名或分类"
                    : "搜索标题或作者"
                }
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <CgpNativeSelect
                aria-label="状态"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">全部状态</option>
                {Object.entries(
                  page === "official" ? statuses : { 0: "草稿", 1: "已发布" },
                ).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </CgpNativeSelect>
            </FilterBar>
          )}
          {page === "official" &&
            (!accounts.length ? (
              <EmptyState
                title={q || filter ? "没有匹配的官方账号" : "暂无官方账号"}
                description={
                  q || filter
                    ? "请调整搜索词或清除筛选条件。"
                    : manager
                      ? "点击「创建官方账号」添加第一个发布身份。"
                      : "请联系管理员分配发布权限。"
                }
              />
            ) : (
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>账号</th>
                      <th>分类</th>
                      <th>默认主题</th>
                      <th>地区</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((a) => (
                      <tr key={a.user_id}>
                        <td>
                          <button onClick={() => task(() => open(a.user_id))}>
                            {a.avatar && <img src={a.avatar} alt="" />}
                            {a.nickname} · @{a.domain}
                          </button>
                        </td>
                        <td>{a.category}</td>
                        <td>{a.default_topic}</td>
                        <td>{a.location}</td>
                        <td>{statuses[a.status]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          {page === "profile" && manager && (
            <form
              className={styles.form}
              onSubmit={(e) => form(e, id ? "edit" : "create")}
            >
              {fields.map(([k, label, n]) => (
                <label key={k}>
                  {label}
                  <CgpInput
                    name={k}
                    defaultValue={selected?.[k] || ""}
                    maxLength={n}
                    required={["domain", "nickname", "category"].includes(k)}
                    pattern={
                      k === "domain" ? "[a-z][a-z0-9_\\-]{2,39}" : undefined
                    }
                    placeholder={k === "domain" ? "3–40 位，小写字母开头" : ""}
                  />
                </label>
              ))}
              <label>
                默认帖子类型
                <CgpNativeSelect
                  name="default_kind"
                  defaultValue={selected?.default_kind || "post"}
                >
                  {publicationTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </CgpNativeSelect>
              </label>
              <label>
                简介
                <CgpTextarea
                  name="introduction"
                  maxLength={500}
                  defaultValue={selected?.introduction || ""}
                />
              </label>
              <CgpButton type="submit">保存账号</CgpButton>
            </form>
          )}
          {page === "detail" && selected && detail && (
            <>
              {selected.cover && (
                <img
                  className={styles.cover}
                  src={selected.cover}
                  alt="账号封面"
                />
              )}
              <p>
                @{selected.domain} · {selected.category} ·{" "}
                {statuses[selected.status]} · {selected.location} ·{" "}
                {selected.default_kind} · {selected.default_topic}
              </p>
              <p>{selected.introduction}</p>
              <div className={styles.actions}>
                {selected.status === "active" && (
                  <button
                    className={styles.primary}
                    onClick={() => compose(id)}
                  >
                    创建帖子
                  </button>
                )}
                {manager && selected.status !== "archived" && (
                  <>
                    <button onClick={() => go("profile", id)}>编辑</button>
                    <button
                      onClick={() =>
                        change("status", {
                          status:
                            selected.status === "active"
                              ? "inactive"
                              : "active",
                        })
                      }
                    >
                      {selected.status === "active" ? "停用" : "启用"}
                    </button>
                    <button
                      onClick={() =>
                        confirm(
                          "归档后不可恢复，已发布内容将保留。确认归档？",
                        ) && change("status", { status: "archived" })
                      }
                    >
                      归档
                    </button>
                  </>
                )}
              </div>
              {manager && selected.status !== "archived" && (
                <>
                  <h3>账号权限</h3>
                  <form
                    className={styles.actions}
                    onSubmit={(e) => form(e, "grant")}
                  >
                    <CgpNativeSelect
                      name="target"
                      aria-label="运营人员"
                      required
                      defaultValue=""
                    >
                      <option value="">
                        {data.operators?.length
                          ? "选择已准入的运营人员"
                          : "尚未配置运营人员"}
                      </option>
                      {data.operators?.map(({ id: uid, email }) => (
                        <option key={uid} value={uid}>
                          {email} · #{uid}
                        </option>
                      ))}
                    </CgpNativeSelect>
                    <CgpNativeSelect name="permission" aria-label="权限">
                      <option value="editor">编辑草稿</option>
                      <option value="publisher">编辑并发布</option>
                    </CgpNativeSelect>
                    <button>授权</button>
                  </form>
                  {detail.permissions.map((p) => (
                    <p key={p.operator_id}>
                      #{p.operator_id} · {p.permission}{" "}
                      <button
                        onClick={() =>
                          change("grant", {
                            target: p.operator_id,
                            permission: "revoke",
                          })
                        }
                      >
                        撤销
                      </button>
                    </p>
                  ))}
                </>
              )}
              <h3>操作记录 · 最近 100 条</h3>
              <table>
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>操作人</th>
                    <th>操作</th>
                    <th>目标</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.activity.map((a) => (
                    <tr key={a.id}>
                      <td>{new Date(a.created_at * 1000).toLocaleString()}</td>
                      <td>#{a.operator_id}</td>
                      <td>{a.action}</td>
                      <td>
                        {a.article_id ? "帖子 #" + a.article_id : "账号 #" + id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {page==="posts" && manager && <CommunityReview request={request}/>}
          {page === "posts" &&
            (!posts.length ? (
              <EmptyState
                title={q || filter ? "没有匹配的帖子" : "暂无帖子"}
                description={
                  q || filter
                    ? "请调整搜索词或清除筛选条件。"
                    : active.length
                      ? "点击「创建帖子」撰写第一篇内容。"
                      : "需要先有一个已启用且已授权的官方账号。"
                }
              />
            ) : (
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>标题</th>
                      <th>发布身份</th>
                      <th>类型</th>
                      <th>状态</th>
                      <th>操作人</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((p) => {
                      const a = data.accounts.find(
                        (a) => a.user_id === p.user_id,
                      );
                      return (
                        <tr key={p.id}>
                          <td>{p.article_title}</td>
                          <td>{a?.nickname}</td>
                          <td>{p.content_kind}</td>
                          <td>{p.post_status ? "已发布" : "草稿"}</td>
                          <td>#{p.operator_id}</td>
                          <td>
                            {a?.status === "active" &&
                              (!p.post_status ||
                                manager ||
                                a.permission === "publisher") && (
                                <button
                                  onClick={() =>
                                    task(async () => {
                                      const raw = await request<
                                        Parameters<typeof restore>[0]
                                      >({
                                        action: "read",
                                        article_id: p.id,
                                        official_id: p.user_id,
                                      });
                                      const content = restore(raw);
                                      compose(p.user_id);
                                      setInitial(content);
                                    })
                                  }
                                >
                                  编辑
                                </button>
                              )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ))}
          {page === "compose" && (
            <PostComposer
              styles={styles}
              t={(s) => s}
              cancel={
                <button type="button" onClick={() => go("posts")}>
                  取消
                </button>
              }
              official={{
                accounts: active,
                selected: id,
                categories: data.categories,
                manager: data.manager,
                initial,
              }}
              upload={async (file, uid) => {
                const fd = new FormData();
                fd.set("action", "upload");
                fd.set("official_id", String(uid));
                fd.set("file", file);
                return (await request<{ ori_pic_id: string }>(fd)).ori_pic_id;
              }}
              submit={async (input) => {
                await request({
                  ...input,
                  action: input.is_publish ? "publish" : "save",
                });
                go("posts");
                toast.success(input.is_publish ? "已发布" : "已保存草稿");
                await task(load);
              }}
            />
          )}
        </fieldset>
      )}
    </section>
  );
}
