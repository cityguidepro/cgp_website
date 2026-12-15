"use client";

import { useAuth } from "@payloadcms/ui";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { admitted } from "../access/operator";

const sections = [
  [
    "社区发布",
    [
      ["official", "官方账号", "管理发布身份、账号状态与运营权限"],
      ["posts", "帖子管理", "撰写帖子，管理草稿与已发布内容"],
    ],
  ],
  [
    "文档与知识",
    [
      ["cgp-documents", "社区文档", "编辑和发布社区文档"],
      ["cgp-sections", "文档目录", "维护文档分类与排序"],
      ["cgp-knowledge", "知识中心", "管理知识文章与内容更新"],
      ["knowledge-sections", "知识目录", "维护知识分类与排序"],
    ],
  ],
  [
    "服务商",
    [["cgp-providers", "服务商目录", "管理服务商资料、分类与覆盖地区"]],
  ],
] as const;

export function useCommunitySections() {
  const { user, permissions } = useAuth();
  return sections
    .map(([title, entries]) => ({
      title,
      links: entries.flatMap(([id, label, description]) => {
        const panel = id === "official" || id === "posts";
        const access = panel ? undefined : permissions?.collections?.[id];
        if (panel ? !admitted(user) : !access?.read) return [];
        const href = panel ? "/admin?panel=" + id : "/admin/collections/" + id;
        return [
          {
            id,
            label,
            description,
            href,
            panel,
            create: access?.create ? href + "/create" : null,
          },
        ];
      }),
    }))
    .filter((section) => section.links.length);
}

export default function OfficialNav() {
  const path = usePathname();
  const panel = useSearchParams().get("panel");
  const links = useCommunitySections().flatMap((section) => section.links);
  if (!links.length) return null;
  return (
    <>
      {links.map(({ id, label, href, panel: isPanel }) => {
        const active = isPanel
          ? path === "/admin" && panel === id
          : path === href || path.startsWith(href + "/");
        return (
          <Link
            key={id}
            id={"nav-" + id}
            className="nav__link"
            href={href}
            aria-current={active ? "page" : undefined}
            prefetch={false}
          >
            {active && <div className="nav__link-indicator" />}
            <span className="nav__link-label">{label}</span>
          </Link>
        );
      })}
    </>
  );
}
