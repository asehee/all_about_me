import { useCallback, useEffect, useRef, useState } from 'react'
import type { Post } from '@/types/blog'
import { blogApi } from '@/services/blogApi'

export function useBlogData(postType: 'blog' | 'article') {
  const [posts, setPosts] = useState<Post[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  const loadData = useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)
    try {
      const [fetchedPosts, fetchedTags] = await Promise.all([
        blogApi.getPosts({ type: postType }),
        blogApi.getTags({ type: postType }),
      ])
      if (requestId !== requestIdRef.current) return
      setPosts(fetchedPosts)
      setTags(fetchedTags)
    } catch (e) {
      if (requestId !== requestIdRef.current) return
      setError(e instanceof Error ? e.message : 'Failed to load journal data')
    } finally {
      if (requestId === requestIdRef.current) setLoading(false)
    }
  }, [postType])

  useEffect(() => {
    void loadData()
    return () => {
      requestIdRef.current += 1
    }
  }, [loadData])

  return { posts, tags, loading, error, loadData }
}
