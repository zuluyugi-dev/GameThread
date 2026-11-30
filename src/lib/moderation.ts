import type { Role, VGCommunityPost, VGReport } from "../app/(frontend)/vg-store"

/** Compute a local demo moderation action; old reports may not have target IDs. */
export function actionReport(role: Role, reports: VGReport[], posts: VGCommunityPost[], id: string) {
  if (role !== "Admin" && role !== "Moderator") return null
  const report = reports.find((item) => item.id === id && item.status === "Pending")
  if (!report?.targetId || !report.postId) return null
  const post = posts.find((item) => item.id === report.postId)
  if (!post) return null
  let nextPosts: VGCommunityPost[]
  if (report.type === "Post" && report.targetId === post.id) {
    nextPosts = posts.map((item) => item.id === post.id ? { ...item, status: "Hidden" as const } : item)
  } else if (report.type === "Comment" && post.comments.some((comment) => comment.id === report.targetId)) {
    nextPosts = posts.map((item) => item.id === post.id ? { ...item, comments: item.comments.filter((comment) => comment.id !== report.targetId) } : item)
  } else return null
  return { report, posts: nextPosts, reports: reports.map((item) => item.id === id ? { ...item, status: "Actioned" as const } : item) }
}
