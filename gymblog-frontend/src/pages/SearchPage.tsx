import { useState, useEffect, useCallback } from 'react'
import { Search, User, Hash, TrendingUp, Star } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Tabs } from '../components/ui/Tabs'
import { PostCard } from '../components/posts/PostCard'
import { Badge } from '../components/ui/Badge'
import { postService } from '../services/postService'
import { searchService } from '../services/searchService'
import type { Post, User as UserType } from '../types'
import { useNavigate } from 'react-router-dom'

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [featuredPosts, setFeaturedPosts] = useState<Post[]>([])
  const [suggestedUsers, setSuggestedUsers] = useState<UserType[]>([])
  const [searchResults, setSearchResults] = useState<{
    posts: Post[]
    users: UserType[]
    hashtags: Array<{ id: string; postCount: number; createdAt: number }>
  }>({ posts: [], users: [], hashtags: [] })
  const [searching, setSearching] = useState(false)
  const navigate = useNavigate()
  
  useEffect(() => {
    loadSearchData()
  }, [])
  
  const loadSearchData = async () => {
    try {
      // Load featured posts
      const posts = await postService.getPosts()
      setFeaturedPosts(posts.slice(0, 10)) // Get top 10 posts
      
      // TODO: Load suggested users from API
      // For now, set empty array
      setSuggestedUsers([])
    } catch (error) {
      console.error('Failed to load search data:', error)
    }
  }

  // Debounced search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery || !searchQuery.trim()) {
      setSearchResults({ posts: [], users: [], hashtags: [] })
      return
    }

    try {
      setSearching(true)
      const results = await searchService.search({
        query: searchQuery.trim(),
        limit: 10,
      })
      console.log('Search results:', results)
      setSearchResults(results)
    } catch (error) {
      console.error('Failed to search:', error)
      setSearchResults({ posts: [], users: [], hashtags: [] })
    } finally {
      setSearching(false)
    }
  }, [])

  // Debounce search API calls
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        performSearch(query)
      } else {
        setSearchResults({ posts: [], users: [], hashtags: [] })
      }
    }, 500) // Wait 500ms after user stops typing

    return () => clearTimeout(timeoutId)
  }, [query, performSearch])
  const trendingHashtags = [
    {
      tag: 'legday',
      posts: 15234,
      growth: '+12%',
    },
    {
      tag: 'fitness',
      posts: 28456,
      growth: '+8%',
    },
    {
      tag: 'gym',
      posts: 34567,
      growth: '+15%',
    },
    {
      tag: 'workout',
      posts: 19876,
      growth: '+10%',
    },
    {
      tag: 'nutrition',
      posts: 12345,
      growth: '+6%',
    },
    {
      tag: 'healthylifestyle',
      posts: 23456,
      growth: '+9%',
    },
  ]
  // Use API search results if query exists, otherwise use featured/default data
  const filteredPosts = query.trim() ? searchResults.posts : featuredPosts
  const filteredUsers = query.trim() ? searchResults.users : suggestedUsers
  
  // For hashtags, use API results if query exists, otherwise use trending
  const filteredHashtags = query.trim()
    ? searchResults.hashtags.map((hashtag) => ({
        tag: hashtag.id.replace('#', ''),
        posts: hashtag.postCount,
        growth: '', // API doesn't provide growth data
      }))
    : trendingHashtags

  const tabs = [
    {
      id: 'posts',
      label: 'Bài viết nổi bật',
      content: (
        <div>
          <div className="flex items-center space-x-2 mb-4 text-orange-600 dark:text-orange-400">
            <Star className="w-5 h-5 fill-current" />
            <span className="font-semibold">
              {query
                ? `Kết quả tìm kiếm: "${query}"`
                : 'Bài viết được yêu thích nhất tuần này'}
            </span>
          </div>
          <div className="space-y-6">
            {searching ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                Đang tìm kiếm...
              </p>
            ) : filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                {query.trim() ? 'Không tìm thấy bài viết nào' : 'Đang tải bài viết...'}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'users',
      label: 'Gợi ý người dùng',
      content: (
        <div>
          <div className="flex items-center space-x-2 mb-4 text-blue-600 dark:text-blue-400">
            <User className="w-5 h-5" />
            <span className="font-semibold">
              {query
                ? `Kết quả tìm kiếm người dùng`
                : 'Những người bạn có thể quan tâm'}
            </span>
          </div>
          <div className="space-y-4">
            {searching ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                Đang tìm kiếm...
              </p>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <Card
                  key={user.id}
                  className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/profile/${user.id}`)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar src={user.avatar} alt={user.name} />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {user.name}
                        </p>
                        {user.bio && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {user.bio}
                          </p>
                        )}
                        {user.followers !== undefined && (
                          <div className="flex items-center space-x-2 mt-1">
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              {user.followers.toLocaleString()} người theo dõi
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant={user.isFollowing ? 'ghost' : 'primary'}
                      size="sm"
                    >
                      {user.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                {query.trim() ? 'Không tìm thấy người dùng nào' : 'Chưa có người dùng được gợi ý'}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'hashtags',
      label: 'Hashtags thịnh hành',
      content: (
        <div>
          <div className="flex items-center space-x-2 mb-4 text-green-600 dark:text-green-400">
            <TrendingUp className="w-5 h-5" />
            <span className="font-semibold">
              {query ? `Kết quả tìm kiếm hashtag` : 'Hashtags được quan tâm nhất'}
            </span>
          </div>
          <div className="space-y-4">
            {filteredHashtags.length > 0 ? (
              filteredHashtags.map((item, idx) => (
                <Card
                  key={item.tag}
                  className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center">
                        <Hash className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            #{item.tag}
                          </p>
                          {idx < 3 && !query && (
                            <Badge variant="warning" className="text-xs">
                              <TrendingUp className="w-3 h-3 mr-1" />
                              Hot
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.posts.toLocaleString()} bài viết
                        </p>
                        {item.growth && (
                          <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                            {item.growth} trong tuần này
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                Không tìm thấy hashtag nào
              </p>
            )}
          </div>
        </div>
      ),
    },
  ]
  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <Card className="p-6 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm bài viết, người dùng, hashtags..."
            className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </Card>

      <Tabs tabs={tabs} />
    </div>
  )
}
