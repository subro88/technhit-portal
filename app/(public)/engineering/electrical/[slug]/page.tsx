import React from "react";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/posts";
import MdxRenderer from "@/components/mdx/MdxRenderer";
import TechArticleJsonLd from "@/components/seo/TechArticleJsonLd";
import VideoJsonLd from "@/components/seo/VideoJsonLd";
import EngineeringArticleView from "@/components/engineering/EngineeringArticleView";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ mode?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug("engineering/electrical", slug);
  if (!post) return { title: "Guide Not Found" };

  return {
    title: `${post.title} | TechNHIT Electrical Engineering`,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      url: `https://technhit.in/engineering/electrical/${post.slug}`,
      type: "article",
      publishedTime: post.date,
    },
  };
}

export const revalidate = 60;

export default async function ElectricalArticlePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = searchParams ? await searchParams : {};
  const initialTab =
    sp.mode === "lab"
      ? "lab"
      : sp.mode === "practice"
      ? "practice"
      : "guide";
  const post = getPostBySlug("engineering/electrical", slug);

  if (!post) {
    notFound();
  }

  const articleUrl = `https://technhit.in/engineering/electrical/${post.slug}`;

  return (
    <>
      <TechArticleJsonLd
        title={post.title}
        description={post.summary}
        datePublished={post.date}
        url={articleUrl}
        proficiencyLevel="Intermediate"
        dependencies={["AC Circuits", "Complex Numbers", "Phasors"]}
      />

      {post.youtubeId && (
        <VideoJsonLd
          name={post.title}
          description={post.summary}
          thumbnailUrl={`https://i.ytimg.com/vi/${post.youtubeId}/hqdefault.jpg`}
          uploadDate={post.date}
          embedUrl={`https://www.youtube.com/embed/${post.youtubeId}`}
        />
      )}

      <EngineeringArticleView post={post} initialTab={initialTab}>
        <MdxRenderer content={post.content} />
      </EngineeringArticleView>
    </>
  );
}
