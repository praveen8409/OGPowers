import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Home,
  Factory,
  Zap,
  BookOpen,
  Building2,
  Upload,
  Check,
  X,
  Sparkles,
  AlertTriangle,
  ListPlus,
  Search
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { LeadMagnet } from '../types';
import { compressImage } from '../utils/storageUtils';

export default function LeadMagnetsTab() {
  const { leadMagnets, addLeadMagnet, updateLeadMagnet, deleteLeadMagnet, toggleLeadMagnetActive } = useSiteContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'residential' | 'commercial' | 'agricultural'>('all');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMagnet, setEditingMagnet] = useState<LeadMagnet | null>(null);

  const [formData, setFormData] = useState<{
    category: 'residential' | 'commercial' | 'agricultural';
    badge: string;
    title: string;
    subtitle: string;
    iconName: string;
    coverImage: string;
    fileSize: string;
    pages: number;
    pdfTitle: string;
    highlights: string[];
    keyTakeaways: string[];
    isActive: boolean;
  }>({
    category: 'residential',
    badge: 'Homeowners & Societies',
    title: '',
    subtitle: '',
    iconName: 'Home',
    coverImage: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
    fileSize: '2.5 MB PDF',
    pages: 15,
    pdfTitle: 'Solar_Guide_OGPowers.pdf',
    highlights: ['Govt Subsidy breakdown', 'Net-metering rules', 'Bank loan low EMI info'],
    keyTakeaways: ['Direct bank account subsidy transfer.', 'Breakeven in 3 years.'],
    isActive: true,
  });

  const [newHighlight, setNewHighlight] = useState('');
  const [newTakeaway, setNewTakeaway] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredMagnets = (leadMagnets || []).filter(magnet => {
    const matchesCategory = categoryFilter === 'all' || magnet.category === categoryFilter;
    const matchesSearch =
      magnet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      magnet.badge.toLowerCase().includes(searchQuery.toLowerCase()) ||
      magnet.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenAddModal = () => {
    setEditingMagnet(null);
    setFormData({
      category: 'residential',
      badge: 'Homeowners & Societies',
      title: '',
      subtitle: '',
      iconName: 'Home',
      coverImage: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
      fileSize: '2.5 MB PDF',
      pages: 15,
      pdfTitle: 'Solar_Guide_OGPowers.pdf',
      highlights: ['Subsidy breakdown & application process', 'DISCOM net-metering approval checklist'],
      keyTakeaways: ['Direct bank account subsidy transfer.', '25 years panel warranty info.'],
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (magnet: LeadMagnet) => {
    setEditingMagnet(magnet);
    setFormData({
      category: magnet.category,
      badge: magnet.badge,
      title: magnet.title,
      subtitle: magnet.subtitle,
      iconName: magnet.iconName || 'FileText',
      coverImage: magnet.coverImage,
      fileSize: magnet.fileSize,
      pages: magnet.pages,
      pdfTitle: magnet.pdfTitle,
      highlights: [...magnet.highlights],
      keyTakeaways: [...magnet.keyTakeaways],
      isActive: magnet.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedBase64 = await compressImage(file, 1200, 1200, 0.82);
        setFormData(prev => ({ ...prev, coverImage: compressedBase64 }));
      } catch (err) {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            setFormData(prev => ({ ...prev, coverImage: reader.result as string }));
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleAddHighlight = () => {
    if (newHighlight.trim()) {
      setFormData(prev => ({ ...prev, highlights: [...prev.highlights, newHighlight.trim()] }));
      setNewHighlight('');
    }
  };

  const handleRemoveHighlight = (index: number) => {
    setFormData(prev => ({ ...prev, highlights: prev.highlights.filter((_, i) => i !== index) }));
  };

  const handleAddTakeaway = () => {
    if (newTakeaway.trim()) {
      setFormData(prev => ({ ...prev, keyTakeaways: [...prev.keyTakeaways, newTakeaway.trim()] }));
      setNewTakeaway('');
    }
  };

  const handleRemoveTakeaway = (index: number) => {
    setFormData(prev => ({ ...prev, keyTakeaways: prev.keyTakeaways.filter((_, i) => i !== index) }));
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.badge.trim()) return;

    let badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    if (formData.category === 'commercial') badgeColor = 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    if (formData.category === 'agricultural') badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';

    const payload = {
      ...formData,
      badgeColor,
    };

    if (editingMagnet) {
      await updateLeadMagnet(editingMagnet.id, payload);
    } else {
      await addLeadMagnet(payload);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-2xl border border-white/10">
        <div>
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            Lead Magnet Engine Controls
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Manage downloadable PDF blueprints, subsidies, and guides shown to prospective clients to capture high-intent leads.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>Add New Lead Guide</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-xl border border-white/5">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Guides' },
            { id: 'residential', label: 'Residential' },
            { id: 'commercial', label: 'Commercial' },
            { id: 'agricultural', label: 'Agricultural / Chakki' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search guides..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-200 text-xs focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Lead Magnets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMagnets.map(magnet => (
          <div
            key={magnet.id}
            className={`rounded-2xl border bg-slate-900/80 overflow-hidden flex flex-col justify-between transition-all ${
              magnet.isActive === false
                ? 'border-slate-800 opacity-60'
                : 'border-white/10 hover:border-amber-500/40'
            }`}
          >
            <div>
              {/* Cover Banner */}
              <div className="relative h-40 bg-slate-950 overflow-hidden">
                <img
                  src={magnet.coverImage}
                  alt={magnet.title}
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/50" />

                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border backdrop-blur-md ${magnet.badgeColor || 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                    {magnet.badge}
                  </span>
                </div>

                <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-slate-300 border border-white/10 font-mono">
                  {magnet.fileSize} • {magnet.pages}p
                </div>
              </div>

              {/* Body Content */}
              <div className="p-5 space-y-3">
                <h4 className="font-bold text-slate-100 text-sm leading-snug line-clamp-2">
                  {magnet.title}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {magnet.subtitle}
                </p>

                {/* File PDF name */}
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/5 text-[11px] font-mono text-amber-300/90 truncate flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <span className="truncate">{magnet.pdfTitle}</span>
                </div>

                {/* Highlights Count */}
                <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-2 border-t border-white/5">
                  <span className="text-amber-400 font-semibold">{magnet.highlights.length} Highlights</span>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">{magnet.keyTakeaways.length} Key Takeaways</span>
                </div>
              </div>
            </div>

            {/* Footer Action Controls */}
            <div className="p-4 bg-slate-950/60 border-t border-white/5 flex items-center justify-between gap-2">
              <button
                onClick={() => toggleLeadMagnetActive(magnet.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  magnet.isActive !== false
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {magnet.isActive !== false ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Active</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hidden</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEditModal(magnet)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                  title="Edit Guide Content"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {deleteConfirmId === magnet.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        deleteLeadMagnet(magnet.id);
                        setDeleteConfirmId(null);
                      }}
                      className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer hover:bg-red-500"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(magnet.id)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                    title="Delete Guide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form for Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#071A3B] border border-amber-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                <span>{editingMagnet ? 'Edit Lead Guide' : 'Add New Lead Guide'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Customer Category <span className="text-amber-400">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                  >
                    <option value="residential">Residential (Homeowners & Societies)</option>
                    <option value="commercial">Commercial & Factories</option>
                    <option value="agricultural">Agricultural & Flour Mills (Atta Chakki)</option>
                  </select>
                </div>

                {/* Badge Label */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Audience Badge Text <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Homeowners & Societies"
                    value={formData.badge}
                    onChange={e => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Guide Title <span className="text-amber-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PM Surya Ghar 2026: Rooftop Solar & Subsidy Blueprint"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Subtitle / Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Subtitle / Summary Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Comprehensive guide on subsidies, net-metering approval, and low-interest solar bank loans..."
                  value={formData.subtitle}
                  onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Icon & File Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Display Icon
                  </label>
                  <select
                    value={formData.iconName}
                    onChange={e => setFormData({ ...formData, iconName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                  >
                    <option value="Home">Home Icon</option>
                    <option value="Factory">Factory / Plant Icon</option>
                    <option value="Zap">Lightning / Motor Icon</option>
                    <option value="BookOpen">Book Icon</option>
                    <option value="FileText">PDF Document Icon</option>
                    <option value="Building2">Commercial Building Icon</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    File Size Display
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2.4 MB PDF"
                    value={formData.fileSize}
                    onChange={e => setFormData({ ...formData, fileSize: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Number of Pages
                  </label>
                  <input
                    type="number"
                    value={formData.pages}
                    onChange={e => setFormData({ ...formData, pages: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Download PDF Filename */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Downloaded PDF Filename
                </label>
                <input
                  type="text"
                  placeholder="e.g. PM_Surya_Ghar_2026_Subsidy_Guide_OGPowers.pdf"
                  value={formData.pdfTitle}
                  onChange={e => setFormData({ ...formData, pdfTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs font-mono focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Cover Image Upload / URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Cover Image
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Image URL or upload below"
                    value={formData.coverImage}
                    onChange={e => setFormData({ ...formData, coverImage: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-slate-100 text-xs focus:border-amber-400 focus:outline-none"
                  />
                  <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Highlights List Section */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Included Highlights (Bullet Points)
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {formData.highlights.map((h, index) => (
                    <div key={index} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 text-xs text-slate-200">
                      <span>• {h}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(index)}
                        className="text-slate-400 hover:text-red-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add new highlight point..."
                    value={newHighlight}
                    onChange={e => setNewHighlight(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddHighlight())}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddHighlight}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 font-bold text-xs border border-amber-500/30 hover:bg-amber-500/30"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Key Takeaways Section */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Key Takeaways
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {formData.keyTakeaways.map((k, index) => (
                    <div key={index} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 text-xs text-slate-200">
                      <span>✔ {k}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTakeaway(index)}
                        className="text-slate-400 hover:text-red-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add key takeaway..."
                    value={newTakeaway}
                    onChange={e => setNewTakeaway(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTakeaway())}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddTakeaway}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30 hover:bg-emerald-500/30"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Save / Submit Button */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  {editingMagnet ? 'Save Changes' : 'Create Lead Guide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
