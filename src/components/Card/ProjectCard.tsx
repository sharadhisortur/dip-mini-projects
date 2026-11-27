import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface ProjectCardProps {
  number: string;
  title: string;
  description: string;
  tags: string[];
  route: string;
  thumbnail: React.ReactNode;
  accentColor: string;
}

export default function ProjectCard({ number, title, description, tags, route, thumbnail, accentColor }: ProjectCardProps) {
  return (
    <div className="card-hover group relative flex flex-col bg-graphite-800 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Thumbnail area */}
      <div className="relative h-44 overflow-hidden bg-graphite-700 border-b border-slate-800">
        {thumbnail}
        {/* Number badge */}
        <div className="absolute top-3 left-3 font-mono text-xs font-semibold text-slate-500 bg-graphite-900/80 px-2 py-1 rounded-md border border-slate-700/60">
          {number}
        </div>
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-graphite-800 via-transparent to-transparent opacity-60" />
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-6">
        <h3 className={`font-semibold text-sm uppercase tracking-wider mb-2 ${accentColor}`}>
          {title}
        </h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-4 flex-1">
          {description}
        </p>
        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {tags.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
        {/* CTA */}
        <Link
          to={route}
          className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg border border-slate-700 group-hover:border-blue-500/50 text-slate-300 group-hover:text-blue-400 text-sm font-medium transition-all duration-200 hover:bg-blue-500/5"
        >
          <span>Explore Project</span>
          <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
