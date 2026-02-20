import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Settings, LogOut, Edit3, Save, X } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { userService } from '@/services/userService';
import { SKILLS, STATUS_OPTIONS } from '@/mockData/users';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser, updateCurrentUser, resetStore, friends } = useUserStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    alias: currentUser?.alias || '',
    isAnonymous: currentUser?.isAnonymous || false,
    skills: currentUser?.skills || [],
    status: currentUser?.status || '',
  });

  const handleSave = async () => {
    setSaving(true);
    await userService.updateProfile(formData);
    setSaving(false);
    setEditing(false);
    toast.success('Profile updated!');
  };

  const handleLogout = () => {
    resetStore();
    navigate('/');
  };

  const toggleSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill) ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
    }));
  };

  const displayName = currentUser?.isAnonymous ? currentUser?.alias : currentUser?.name;

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-foreground">Profile</h1>
          {!editing ? (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              <Edit3 className="w-4 h-4 mr-1" /> Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}><X className="w-4 h-4" /></Button>
              <Button size="sm" onClick={handleSave} disabled={saving} className="btn-gradient-primary">
                <Save className="w-4 h-4 mr-1" /> Save
              </Button>
            </div>
          )}
        </div>
      </header>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 max-w-lg mx-auto">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mb-4">
            <span className="text-3xl font-bold text-primary">{displayName?.slice(0, 2).toUpperCase()}</span>
          </div>
          <h2 className="text-xl font-bold text-foreground">{displayName || 'Anonymous'}</h2>
          <p className="text-muted-foreground">{currentUser?.industry}</p>
        </div>

        {editing ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
              <div>
                <Label className="text-foreground font-medium">Stay Anonymous</Label>
                <p className="text-xs text-muted-foreground">Use an alias instead of your name</p>
              </div>
              <Switch checked={formData.isAnonymous} onCheckedChange={(c) => setFormData((p) => ({ ...p, isAnonymous: c }))} />
            </div>
            
            <div className="space-y-2">
              <Label>{formData.isAnonymous ? 'Alias' : 'Name'}</Label>
              <Input
                value={formData.isAnonymous ? formData.alias : formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, [formData.isAnonymous ? 'alias' : 'name']: e.target.value }))}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <div className="grid grid-cols-1 gap-2">
                {STATUS_OPTIONS.map((s) => (
                  <button key={s} onClick={() => setFormData((p) => ({ ...p, status: s }))} className={cn('p-3 rounded-xl text-sm text-left', formData.status === s ? 'bg-primary text-primary-foreground' : 'bg-muted/50 hover:bg-muted')}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Skills</Label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {SKILLS.slice(0, 20).map((skill) => (
                  <button key={skill} onClick={() => toggleSkill(skill)} className={cn('skill-tag', formData.skills.includes(skill) && 'skill-tag-selected')}>
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="card-elevated p-4">
              <h3 className="font-semibold text-foreground mb-3">About</h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Status:</span> <span className="text-foreground">{currentUser?.status}</span></p>
                <p><span className="text-muted-foreground">Experience:</span> <span className="text-foreground">{currentUser?.experience}</span></p>
                <p><span className="text-muted-foreground">Friends:</span> <span className="text-foreground">{friends.length}</span></p>
              </div>
            </div>

            <div className="card-elevated p-4">
              <h3 className="font-semibold text-foreground mb-3">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {currentUser?.skills.map((skill) => (<span key={skill} className="skill-tag text-xs">{skill}</span>))}
              </div>
            </div>

            <Button variant="outline" onClick={handleLogout} className="w-full"><LogOut className="w-4 h-4 mr-2" />Log Out</Button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
