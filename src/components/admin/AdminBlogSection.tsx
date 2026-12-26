import { useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { SafeImage } from '../SafeImage';
import type { BlogArticle } from '../../types';

const DEFAULT_BLOG_IMAGE = '/src/assets/images/hero_doctor_patient_1798022758605.jpg';

export function AdminBlogSection() {
  const {
    blogArticles,
    upsertBlogArticle,
    toggleBlogHidden,
    deleteBlogArticle,
  } = useClinicData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogArticle | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BlogArticle['category']>('Health Tips');
  const [author, setAuthor] = useState('Dr. Saleem Tabani');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState('');

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setCategory('Health Tips');
    setAuthor('Dr. Saleem Tabani');
    setExcerpt('');
    setBody('');
    setImage('');
    setModalOpen(true);
  };

  const openEdit = (article: BlogArticle) => {
    setEditing(article);
    setTitle(article.title);
    setCategory(article.category);
    setAuthor(article.author);
    setExcerpt(article.excerpt);
    setBody(article.content.join('\n\n'));
    setImage(article.image ?? '');
    setModalOpen(true);
  };

  const handleImagePick = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const paragraphs = body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const article: BlogArticle = editing
      ? {
          ...editing,
          title: title.trim(),
          category,
          author: author.trim() || editing.author,
          excerpt: excerpt.trim() || editing.excerpt,
          content: paragraphs.length ? paragraphs : editing.content,
          image: image || editing.image,
        }
      : {
          id: `blog-${Date.now()}`,
          title: title.trim(),
          category,
          author: author.trim() || 'Dr. Saleem Tabani',
          authorRole: 'Lead Physician',
          date: new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }),
          readTime: '4 min read',
          excerpt:
            excerpt.trim() || 'Practical medical guidance from Dr. Saleem Tabani Clinic.',
          takeaways: ['Consult your doctor for personalized advice.'],
          content: paragraphs.length
            ? paragraphs
            : [excerpt.trim() || 'Practical health advice prepared by our clinical team.'],
          image: image || DEFAULT_BLOG_IMAGE,
        };

    upsertBlogArticle(article);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Blog Management
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Publish, edit, hide, or remove health articles appearing on the Health Blog page.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Blog</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {blogArticles.map((article) => (
          <div
            key={article.id}
            className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col ${
              article.hidden ? 'border-amber-200 opacity-65' : 'border-[#DCE3DD]'
            }`}
          >
            <div className="aspect-[16/9] bg-[#EDF3EE]">
              <SafeImage
                src={article.image}
                alt={article.title}
                className="w-full h-full object-cover"
                fallbackTitle={article.category}
              />
            </div>
            <div className="p-4 flex flex-col flex-1">
              <div className="flex items-center justify-between text-[11.5px] text-[#526158] mb-1.5">
                <span className="font-semibold text-[#1D3729]">{article.category}</span>
                <span>{article.date}</span>
              </div>
              <h3 className="text-[15px] font-bold text-[#0F1813] line-clamp-2 mb-2">
                {article.title}
              </h3>
              <p className="text-[12.5px] text-[#526158] line-clamp-2 flex-1 mb-4">
                {article.excerpt}
              </p>
              <div className="flex items-center justify-between pt-3 border-t border-[#EFF3F0]">
                <button
                  type="button"
                  onClick={() => toggleBlogHidden(article.id)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D3729] cursor-pointer"
                >
                  {article.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {article.hidden ? 'Show' : 'Hide'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(article)}
                    className="p-1.5 rounded-lg bg-[#EDF3EE] text-[#1D3729] hover:bg-[#D5E3D8] cursor-pointer"
                    aria-label="Edit article"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBlogArticle(article.id)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                    aria-label="Delete article"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setModalOpen(false)}>
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-3.5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">
                {editing ? 'Edit Blog Post' : 'Add New Blog Post'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article Title" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={category} onChange={(e) => setCategory(e.target.value as BlogArticle['category'])} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]">
                <option value="Health Tips">Health Tips</option>
                <option value="Common Diseases">Common Diseases</option>
                <option value="Health Awareness">Health Awareness</option>
                <option value="Medical Articles">Medical Articles</option>
              </select>
              <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author Name" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            </div>
            <textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short summary / excerpt..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Full article content (separate paragraphs with blank line)..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <label className="block">
              <span className="block text-[12px] font-semibold mb-1">Optional Cover Photo</span>
              <input type="file" accept="image/*" onChange={(e) => handleImagePick(e.target.files?.[0])} className="w-full text-[12.5px]" />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Save Article</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
