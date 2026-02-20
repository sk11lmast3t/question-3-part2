import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Users, Sparkles } from 'lucide-react';
import { communityService } from '@/services/communityService';
import { SKILLS } from '@/mockData/users';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const CreateCommunityPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    skills: [] as string[],
  });

  const toggleSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const canSubmit = formData.name.trim().length > 0 && formData.description.trim().length > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    
    setSubmitting(true);
    const community = await communityService.createCommunity({
      name: formData.name.trim(),
      description: formData.description.trim(),
      skills: formData.skills,
      adminId: 'current',
    });
    
    setSubmitting(false);
    toast.success('Community created successfully!');
    navigate(`/communities/${community.id}`);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40">
        <div className="flex items-center gap-4 px-4 py-4 max-w-lg mx-auto">
          <button onClick={() => navigate('/communities')} className="p-2 -ml-2 hover:bg-muted rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-foreground">Create Community</h1>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 max-w-lg mx-auto"
      >
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Users className="w-10 h-10 text-primary" />
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Community Name *</Label>
            <Input
              id="name"
              placeholder="e.g., React Developers Hub"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              maxLength={50}
              className="h-12"
            />
            <p className="text-xs text-muted-foreground text-right">
              {formData.name.length}/50
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="What is this community about? Who should join?"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              maxLength={300}
              rows={4}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">
              {formData.description.length}/300
            </p>
          </div>

          <div className="space-y-3">
            <Label>Related Skills (optional)</Label>
            <p className="text-sm text-muted-foreground">
              Add skills to help members discover your community
            </p>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pb-2">
              {SKILLS.slice(0, 20).map((skill) => (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={cn(
                    'skill-tag transition-all',
                    formData.skills.includes(skill) && 'skill-tag-selected'
                  )}
                >
                  {skill}
                </button>
              ))}
            </div>
            {formData.skills.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {formData.skills.length} skill{formData.skills.length > 1 ? 's' : ''} selected
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-8">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className={cn('w-full h-12', canSubmit && 'btn-gradient-primary')}
          >
            {submitting ? (
              'Creating...'
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Create Community
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
