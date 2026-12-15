import config from "@payload-config";
import { getPayload } from "payload";
import { admitted } from "@/access/operator";

export async function POST(req: Request) {
  const deny = (status: number, msg: string) =>
    Response.json({ msg }, { status });
  const origin = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!origin || req.headers.get("origin") !== new URL(origin).origin)
    return deny(403, "来源无效");
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user || !admitted(user)) return deny(401, "请重新登录");
  const key = process.env.CGP_OFFICIAL_SECRET;
  const base = process.env.CGP_COMMUNITY_API?.replace(/\/$/, "");
  if (
    !base ||
    !key ||
    key.length < 32 ||
    (!base.startsWith("https://") && process.env.NODE_ENV === "production")
  )
    return deny(503, "尚未配置社区发布服务");
  const type = req.headers.get("content-type") || "";
  if (!/^(application\/json|multipart\/form-data)(;|$)/i.test(type))
    return deny(415, "格式无效");
  if (Number(req.headers.get("content-length")) > 22 * 1024 * 1024)
    return deny(413, "附件过大");
  try {
    const body = await req.arrayBuffer();
    if (body.byteLength > 22 * 1024 * 1024) return deny(413, "附件过大");
    const operators =
      user.role === "super-admin"
        ? (
            await payload.find({
              collection: "users",
              where: { role: { equals: "cgp-operator" } },
              select: { email: true },
              pagination: false,
              depth: 0,
              overrideAccess: true,
            })
          ).docs.map(({ id, email }) => ({ id: String(id), email }))
        : [];
    const json = type.startsWith("application/json");
    const action = json ? JSON.parse(new TextDecoder().decode(body)) : null;
    if (!json) {
      const form = await new Response(body, {
        headers: { "content-type": type },
      }).formData();
      if (form.getAll("action").length !== 1 || form.get("action") !== "upload")
        return deny(400, "仅上传媒体时可使用表单");
    }
    if (
      action?.action === "grant" &&
      action.permission !== "revoke" &&
      !operators.some((op) => op.id === String(action.target))
    )
      return deny(403, "请选择已准入的运营人员");
    const response = await fetch(base + "/admin/official", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      body,
      headers: {
        "Content-Type": type,
        Accept: "application/json",
        "X-CGP-Key": key,
        "X-CGP-Operator": String(user.id),
        "X-CGP-Role": user.role === "super-admin" ? "super-admin" : "operator",
      },
    });
    if (response.status >= 500) return deny(502, "社区服务异常");
    const result = await response.json();
    if (!response.ok)
      return deny(
        response.status,
        response.status === 422
          ? String(Object.values(result.errors || {}).flat()[0] || "请检查输入")
          : response.status === 403
            ? "没有操作权限或账号已停用"
            : "账号或帖子状态已改变，请刷新",
      );
    if (action?.action === "list" && result.data && user.role === "super-admin")
      result.data.operators = operators;
    return Response.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return deny(502, "暂时无法连接社区服务");
  }
}
