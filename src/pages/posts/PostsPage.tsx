import {
  Clock,
  Heart,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  User,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { postsApi } from "../../api";
import { CreatePostModal } from "../../components/modals";
import { useAuthStore } from "../../stores";
import type { Post, PostType } from "../../types";
import "./Posts.css";

const POST_TYPES: { value: PostType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ANNOUNCEMENT", label: "Announcements" },
  { value: "NOTICE", label: "Notices" },
  { value: "QUESTION", label: "Questions" },
  { value: "WARNING", label: "Warnings" },
  { value: "SOCIAL", label: "Social" },
  { value: "SERVICE", label: "Services" },
];

const POSTS_PER_PAGE = 12;

export function PostsPage() {
  const { isAuthenticated } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<PostType | "ALL">("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const observer = useRef<IntersectionObserver | null>(null);

  // Fetch posts with pagination
  const fetchPosts = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setIsLoading(true);
        setCursor(undefined);
      } else {
        setIsLoadingMore(true);
      }

      try {
        const currentCursor = isRefresh ? undefined : cursor;
        const response = await postsApi.getFeedPaginated({
          type: selectedType === "ALL" ? undefined : selectedType,
          cursor: currentCursor,
          limit: POSTS_PER_PAGE,
        });

        if (isRefresh) {
          setPosts(response.posts);
        } else {
          setPosts((previous) => [...previous, ...response.posts]);
        }

        setCursor(response.nextCursor);
        setHasMore(response.hasMore);
      } catch (error) {
        console.error("Failed to fetch posts:", error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [cursor, selectedType],
  );

  // Initial load and filter change
  useEffect(() => {
    void fetchPosts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedType]);

  // Infinite scroll observer
  const lastPostRef = useCallback(
    (node: HTMLElement | null) => {
      if (isLoading || isLoadingMore) {
        return;
      }

      if (observer.current) {
        observer.current.disconnect();
      }

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            void fetchPosts(false);
          }
        },
        { threshold: 0.1, rootMargin: "200px" },
      );

      if (node) {
        observer.current.observe(node);
      }
    },
    [hasMore, isLoading, isLoadingMore, fetchPosts],
  );

  const handlePostCreated = () => {
    void fetchPosts(true);
  };

  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60_000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) {
      return "Just now";
    }
    if (diffMins < 60) {
      return `${String(diffMins)}m ago`;
    }
    if (diffHours < 24) {
      return `${String(diffHours)}h ago`;
    }
    if (diffDays < 7) {
      return `${String(diffDays)}d ago`;
    }
    return date.toLocaleDateString();
  };

  return (
    <div className="posts-page">
      <div className="page-container">
        {/* Header */}
        <header className="posts-header">
          <div className="header-content">
            <div className="header-title-section">
              <h1 className="page-title">
                <MessageSquare className="title-icon" />
                Community Feed
              </h1>
              <p className="page-subtitle">
                Stay connected with what&apos;s happening in your dorm
              </p>
            </div>
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setShowCreateModal(true);
                }}
                className="btn btn-primary"
              >
                <Plus size={20} />
                New Post
              </button>
            ) : null}
          </div>
        </header>

        {/* Filters */}
        <div className="posts-filters">
          <div className="search-box">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              className="search-input"
            />
          </div>
          <div className="type-filters">
            {POST_TYPES.map((type) => (
              <button
                key={type.value}
                className={`filter-btn ${
                  selectedType === type.value ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedType(type.value);
                }}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Posts List */}
        <div className="posts-content">
          {isLoading ? (
            <div className="loading-screen">
              <div className="atomic-spinner">
                <div className="nucleus"></div>
                <div className="electron e1"></div>
                <div className="electron e2"></div>
                <div className="electron e3"></div>
              </div>
              <p>Loading posts...</p>
            </div>
          ) : filteredPosts.length > 0 ? (
            <>
              <div className="posts-grid">
                {filteredPosts.map((post, index) => (
                  <Link
                    key={post.id}
                    to={`/posts/${post.id}`}
                    className="post-card"
                    ref={
                      index === filteredPosts.length - 1 ? lastPostRef : null
                    }
                  >
                    <div className="post-card-header">
                      <span
                        className={`badge badge-${post.type.toLowerCase()}`}
                      >
                        {post.type}
                      </span>
                      <span className="post-time">
                        <Clock size={14} />
                        {formatDate(post.createdAt)}
                      </span>
                    </div>
                    <h3 className="post-card-title">{post.title}</h3>
                    <p className="post-card-excerpt">
                      {post.content.slice(0, 150)}
                      {post.content.length > 150 ? "..." : ""}
                    </p>
                    <div className="post-card-footer">
                      <div className="post-author">
                        <div className="author-avatar">
                          {post.author?.avatarUrl ? (
                            <img
                              src={post.author.avatarUrl}
                              alt={post.author.firstName}
                            />
                          ) : (
                            <User size={16} />
                          )}
                        </div>
                        <span className="author-name">
                          {post.isAnonymous
                            ? "Anonymous"
                            : (post.author?.nickname ??
                              `${post.author?.firstName ?? ""} ${(post.author?.lastName ?? "")[0]}.`)}
                        </span>
                      </div>
                      <div className="post-stats">
                        <span className="stat">
                          <MessageSquare size={14} />
                          {post._count?.comments || 0}
                        </span>
                        <span className="stat">
                          <Heart size={14} />
                          {post._count?.reactions || 0}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              {isLoadingMore ? (
                <div className="loading-more">
                  <Loader2 className="spinner" size={24} />
                  <span>Loading more posts...</span>
                </div>
              ) : null}
              {!hasMore && filteredPosts.length > 0 && (
                <div className="end-of-feed">
                  <span>You&apos;ve reached the end!</span>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">📝</span>
              <p>No posts found. Be the first to share something!</p>
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    setShowCreateModal(true);
                  }}
                  className="btn btn-primary"
                >
                  Create Post
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
        }}
        onSuccess={handlePostCreated}
      />
    </div>
  );
}
