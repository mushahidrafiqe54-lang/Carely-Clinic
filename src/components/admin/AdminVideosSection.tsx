import { useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  Link2,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { VIDEO_THUMB_HEART_TALK } from '../../data/clinicData';
import { SafeImage } from '../SafeImage';
import type { ClinicVideo } from '../../types';

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

export function AdminVideosSection() {
  const { videos, addVideo, upsertVideo, toggleVideoHidden, deleteVideo } =
    useClinicData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<ClinicVideo | null>(null);
  const [addTab, setAddTab] = useState<'youtube' | 'upload'>('youtube');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ClinicVideo['category']>('Clinic Tour');
  const [speaker, setSpeaker] = useState('Dr. Saleem Tabani');
  const [description, setDescription] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const openAddModal = () => {
    setEditingVideo(null);
    setAddTab('youtube');
    setTitle('');
    setCategory('Clinic Tour');
    setSpeaker('Dr. Saleem Tabani');
    setDescription('');
    setYoutubeUrl('');
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (vid: ClinicVideo) => {
    setEditingVideo(vid);
    setTitle(vid.title);
    setCategory(vid.category);
    setSpeaker(vid.speaker);
    setDescription(vid.description);
    setYoutubeUrl(
      vid.youtubeId ? `https://www.youtube.com/watch?v=${vid.youtubeId}` : ''
    );
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Please enter a video title.');
      return;
    }

    if (editingVideo) {
      let updated: ClinicVideo = {
        ...editingVideo,
        title: title.trim(),
        category,
        speaker: speaker.trim() || editingVideo.speaker,
        description: description.trim() || editingVideo.description,
      };
      if (editingVideo.sourceType === 'youtube' && youtubeUrl.trim()) {
        const ytId = extractYouTubeId(youtubeUrl);
        if (!ytId) {
          setError('Please enter a valid YouTube link.');
          return;
        }
        updated = {
          ...updated,
          youtubeId: ytId,
          thumbnail: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        };
      }
      upsertVideo(updated);
      setModalOpen(false);
      return;
    }

    if (addTab === 'youtube') {
      const ytId = extractYouTubeId(youtubeUrl);
      if (!ytId) {
        setError('Please paste a valid YouTube video link (e.g. youtube.com/watch?v=...).');
        return;
      }
      const newVideo: ClinicVideo = {
        id: `vid-yt-${Date.now()}`,
        title: title.trim(),
        category,
        speaker: speaker.trim() || 'Dr. Saleem Tabani',
        speakerRole: 'Clinic Video',
        duration: 'YouTube',
        durationSec: 0,
        description:
          description.trim() ||
          'Health & clinic update shared by Dr. Saleem Tabani Clinic.',
        thumbnail: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        sourceType: 'youtube',
        youtubeId: ytId,
        isUserAdded: true,
      };
      addVideo(newVideo);
      setModalOpen(false);
      return;
    }

    if (!selectedFile) {
      setError('Please select an MP4, WebM, or MOV video file from your device.');
      return;
    }

    // Store small videos (<= 3.5 MB) as data URL so they persist across refreshes too;
    // larger videos use an object URL kept alive in ClinicDataContext for immediate live playback.
    if (selectedFile.size <= 3.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        const url =
          typeof reader.result === 'string'
            ? reader.result
            : URL.createObjectURL(selectedFile);
        const newLocalVideo: ClinicVideo = {
          id: `vid-local-${Date.now()}`,
          title: title.trim(),
          category,
          speaker: speaker.trim() || 'Dr. Saleem Tabani',
          speakerRole: 'Uploaded Video',
          duration: 'Clinic Video',
          durationSec: 0,
          description:
            description.trim() ||
            'Uploaded from Admin to Dr. Saleem Tabani Clinic videos.',
          thumbnail: VIDEO_THUMB_HEART_TALK,
          sourceType: 'local',
          localUrl: url,
          isUserAdded: true,
        };
        addVideo(newLocalVideo);
        setModalOpen(false);
      };
      reader.readAsDataURL(selectedFile);
      return;
    }

    const blobUrl = URL.createObjectURL(selectedFile);
    const newLocalVideo: ClinicVideo = {
      id: `vid-local-${Date.now()}`,
      title: title.trim(),
      category,
      speaker: speaker.trim() || 'Dr. Saleem Tabani',
      speakerRole: 'Uploaded Video',
      duration: 'Clinic Video',
      durationSec: 0,
      description:
        description.trim() ||
        'Uploaded from Admin to Dr. Saleem Tabani Clinic videos.',
      thumbnail: VIDEO_THUMB_HEART_TALK,
      sourceType: 'local',
      localUrl: blobUrl,
      isUserAdded: true,
    };
    addVideo(newLocalVideo);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Videos Management
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Add YouTube links or upload MP4 clinic videos, edit titles, hide, or delete — every change appears live on the website.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Video</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((video) => (
          <div
            key={video.id}
            className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col ${
              video.hidden ? 'border-amber-200 opacity-65' : 'border-[#DCE3DD]'
            }`}
          >
            <div className="relative aspect-video rounded-xl overflow-hidden bg-[#1D3729] mb-3">
              <SafeImage
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover"
                fallbackTitle={video.category}
              />
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-semibold inline-flex items-center gap-1">
                <Play className="w-2.5 h-2.5 fill-current" />
                {video.duration}
              </span>
              {video.hidden && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[11px] font-bold">
                  Hidden
                </span>
              )}
            </div>
            <p className="text-[11.5px] font-semibold text-[#1D3729]">{video.category}</p>
            <h3 className="text-[14.5px] font-bold text-[#0F1813] leading-snug mt-0.5 line-clamp-2 flex-1">
              {video.title}
            </h3>
            <p className="text-[12px] text-[#526158] mt-1">{video.speaker}</p>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-4">
              <button
                type="button"
                onClick={() => openEditModal(video)}
                className="inline-flex items-center justify-center gap-1 h-9 px-1 rounded-lg bg-[#1D3729] hover:bg-[#14271D] text-white text-[11.5px] sm:text-[12px] font-semibold cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => toggleVideoHidden(video.id)}
                className={`inline-flex items-center justify-center gap-1 h-9 px-1 rounded-lg text-[11.5px] sm:text-[12px] font-semibold cursor-pointer ${
                  video.hidden
                    ? 'bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729]'
                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                }`}
              >
                {video.hidden ? <Eye className="w-3.5 h-3.5 shrink-0" /> : <EyeOff className="w-3.5 h-3.5 shrink-0" />}
                <span>{video.hidden ? 'Show' : 'Hide'}</span>
              </button>
              <button
                type="button"
                onClick={() => deleteVideo(video.id)}
                className="inline-flex items-center justify-center gap-1 h-9 px-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11.5px] sm:text-[12px] font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
          >
            <div className="bg-[#1D3729] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between">
              <h3 className="text-[17px] sm:text-[18px] font-bold">
                {editingVideo ? 'Edit Clinic Video' : 'Add a Clinic Video'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-3.5 max-h-[82vh] overflow-y-auto">
              {!editingVideo && (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAddTab('youtube');
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2.5 sm:px-3 rounded-xl text-[12.5px] sm:text-[13.5px] font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      addTab === 'youtube'
                        ? 'bg-[#1D3729] text-white border-[#1D3729]'
                        : 'bg-white text-[#526158] border-[#DCE3DD] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    <Link2 className="w-4 h-4 shrink-0" />
                    <span>YouTube Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddTab('upload');
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2.5 sm:px-3 rounded-xl text-[12.5px] sm:text-[13.5px] font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      addTab === 'upload'
                        ? 'bg-[#1D3729] text-white border-[#1D3729]'
                        : 'bg-white text-[#526158] border-[#DCE3DD] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>Upload MP4</span>
                  </button>
                </div>
              )}

              {(!editingVideo && addTab === 'youtube') || editingVideo?.sourceType === 'youtube' ? (
                <div>
                  <label className="block text-[12px] font-semibold text-[#2E4035] mb-1">
                    YouTube Video URL
                  </label>
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
                  />
                </div>
              ) : !editingVideo ? (
                <div>
                  <label className="block text-[12px] font-semibold text-[#2E4035] mb-1">
                    Select Video File (.mp4, .webm, .mov)
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                    className="w-full px-3 py-2 rounded-xl border border-dashed border-[#8FA897] bg-[#F6F7F4] text-[13px]"
                  />
                  {selectedFile && (
                    <p className="text-[12px] text-[#1D3729] font-medium mt-1">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>
              ) : null}

              <div>
                <label className="block text-[12px] font-semibold text-[#2E4035] mb-1">
                  Video Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Clinic ECG Checkup Walkthrough"
                  className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#2E4035] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ClinicVideo['category'])
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                  >
                    <option value="Clinic Tour">Clinic Tour</option>
                    <option value="Heart Care">Heart Care</option>
                    <option value="Medicine Tips">Medicine Tips</option>
                    <option value="Child Care">Child Care</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#2E4035] mb-1">
                    Speaker / Doctor
                  </label>
                  <input
                    type="text"
                    value={speaker}
                    onChange={(e) => setSpeaker(e.target.value)}
                    placeholder="Dr. Saleem Tabani"
                    className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#2E4035] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description shown under the video..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
                />
              </div>

              {error && (
                <p className="text-[12.5px] font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer"
                >
                  {editingVideo ? 'Update Video' : 'Publish to Website'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
