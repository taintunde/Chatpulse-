import React, { useState } from 'react';
import { Channel } from '../types';
import { CheckCircle2, Heart, Users, Sparkles, Plus } from 'lucide-react';

interface CommunitiesTabProps {
  channels: Channel[];
  onToggleFollow: (channelId: string) => void;
  onLikePost: (channelId: string) => void;
  isDark: boolean;
}

export const CommunitiesTab: React.FC<CommunitiesTabProps> = ({
  channels,
  onToggleFollow,
  onLikePost,
  isDark,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'channels' | 'communities'>('channels');

  return (
    <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-[#111b21] text-neutral-100' : 'bg-[#f0f2f5] text-neutral-900'} select-none pb-20`}>
      {/* Sub Tabs */}
      <div className={`flex items-center gap-2 p-3 px-4 border-b ${isDark ? 'border-neutral-800 bg-[#111b21]' : 'border-neutral-200 bg-white'}`}>
        <button
          onClick={() => setActiveSubTab('channels')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
            activeSubTab === 'channels'
              ? 'bg-emerald-600 text-white shadow-md'
              : isDark ? 'bg-neutral-800 text-neutral-400 hover:text-white' : 'bg-neutral-100 text-neutral-600 hover:text-black'
          }`}
        >
          Channels
        </button>
        <button
          onClick={() => setActiveSubTab('communities')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
            activeSubTab === 'communities'
              ? 'bg-emerald-600 text-white shadow-md'
              : isDark ? 'bg-neutral-800 text-neutral-400 hover:text-white' : 'bg-neutral-100 text-neutral-600 hover:text-black'
          }`}
        >
          Communities
        </button>
      </div>

      {activeSubTab === 'channels' ? (
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base">Stay updated on topics you care about</h3>
              <p className="text-xs text-neutral-400">Find channels to follow below</p>
            </div>
          </div>

          <div className="space-y-4">
            {channels.map((channel) => (
              <div
                key={channel.id}
                className={`p-4 rounded-2xl border ${isDark ? 'bg-[#182229] border-neutral-800' : 'bg-white border-neutral-200'} shadow-sm space-y-3`}
              >
                {/* Channel Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={channel.avatar}
                      alt={channel.name}
                      className="w-12 h-12 rounded-full object-cover shadow-sm"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-sm">
                        <span>{channel.name}</span>
                        {channel.verified && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                        )}
                      </div>
                      <div className="text-xs text-neutral-400">{channel.followersCount}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => onToggleFollow(channel.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                      channel.isFollowing
                        ? isDark ? 'bg-neutral-700 text-neutral-300' : 'bg-neutral-200 text-neutral-700'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                    }`}
                  >
                    {channel.isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>

                {/* Description */}
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {channel.description}
                </p>

                {/* Recent Post snippet */}
                {channel.recentPost && (
                  <div className={`p-3 rounded-xl ${isDark ? 'bg-[#111b21]' : 'bg-neutral-50'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} space-y-2`}>
                    <p className="text-xs leading-relaxed text-neutral-200">
                      {channel.recentPost.text}
                    </p>

                    {channel.recentPost.imageUrl && (
                      <div className="rounded-lg overflow-hidden max-h-48">
                        <img
                          src={channel.recentPost.imageUrl}
                          alt="Post media"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 text-xs text-neutral-400">
                      <span>{channel.recentPost.timestamp}</span>

                      <button
                        onClick={() => onLikePost(channel.id)}
                        className="flex items-center gap-1.5 text-neutral-400 hover:text-red-400 transition cursor-pointer"
                      >
                        <Heart className="w-4 h-4 hover:fill-red-500" />
                        <span>{channel.recentPost.likesCount.toLocaleString()}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Communities Sub Tab */
        <div className="p-4 space-y-4">
          <div className={`p-6 rounded-2xl text-center space-y-3 ${isDark ? 'bg-[#182229]' : 'bg-white'} border ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
            <div className="w-16 h-16 rounded-full bg-emerald-600/20 text-emerald-500 flex items-center justify-center mx-auto">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-base">Introducing Communities</h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
              Easily organize your related groups and send announcements. Now, your neighborhoods, schools, and workplaces can have their own space.
            </p>
            <button className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg cursor-pointer">
              Start your community
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
