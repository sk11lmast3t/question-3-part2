import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, User, Sparkles, Target, Briefcase, Clock, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useUserStore } from '@/store/userStore';
import { SKILLS, INDUSTRIES, EXPERIENCE_LEVELS, STATUS_OPTIONS } from '@/mockData/users';
import { cn } from '@/lib/utils';

type Step = 'welcome' | 'identity' | 'skills' | 'industry' | 'experience' | 'status' | 'complete';

const steps: Step[] = ['welcome', 'identity', 'skills', 'industry', 'experience', 'status', 'complete'];

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const completeOnboarding = useUserStore((state) => state.completeOnboarding);
  
  const [currentStep, setCurrentStep] = useState<Step>('welcome');
  const [formData, setFormData] = useState({
    name: '',
    alias: '',
    isAnonymous: false,
    skills: [] as string[],
    industry: '',
    experience: '',
    status: '',
  });

  const currentIndex = steps.indexOf(currentStep);
  const progress = ((currentIndex) / (steps.length - 1)) * 100;

  const canProceed = () => {
    switch (currentStep) {
      case 'welcome':
        return true;
      case 'identity':
        return formData.isAnonymous ? formData.alias.trim().length > 0 : formData.name.trim().length > 0;
      case 'skills':
        return formData.skills.length > 0;
      case 'industry':
        return formData.industry !== '';
      case 'experience':
        return formData.experience !== '';
      case 'status':
        return formData.status !== '';
      default:
        return true;
    }
  };

  const nextStep = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex]);
    }
  };

  const prevStep = () => {
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex]);
    }
  };

  const skip = () => {
    nextStep();
  };

  const toggleSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const handleComplete = () => {
    completeOnboarding(formData);
    navigate('/discover');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center mb-6">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-3">
              Welcome to <span className="text-gradient-primary">SkillSwipe</span>
            </h1>
            <p className="text-muted-foreground mb-8 max-w-sm">
              Connect with professionals, join skill-based communities, and find your next career opportunity.
            </p>
            <div className="space-y-4 w-full max-w-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <Target className="w-5 h-5 text-primary" />
                <span className="text-sm text-foreground">Tinder-style professional matching</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <User className="w-5 h-5 text-primary" />
                <span className="text-sm text-foreground">Stay anonymous if you prefer</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <MessageSquare className="w-5 h-5 text-primary" />
                <span className="text-sm text-foreground">Join skill-based communities</span>
              </div>
            </div>
          </motion.div>
        );

      case 'identity':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 mx-auto">
              <User className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Your Identity</h2>
            <p className="text-muted-foreground mb-8 text-center">
              Choose how you want to appear to others
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                <div>
                  <Label htmlFor="anonymous" className="text-foreground font-medium">
                    Stay Anonymous
                  </Label>
                  <p className="text-xs text-muted-foreground">Use an alias instead of your real name</p>
                </div>
                <Switch
                  id="anonymous"
                  checked={formData.isAnonymous}
                  onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isAnonymous: checked }))}
                />
              </div>
              
              {formData.isAnonymous ? (
                <div className="space-y-2">
                  <Label htmlFor="alias">Alias</Label>
                  <Input
                    id="alias"
                    placeholder="e.g., CodeNinja, TechExplorer"
                    value={formData.alias}
                    onChange={(e) => setFormData((prev) => ({ ...prev, alias: e.target.value }))}
                    className="h-12"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Your full name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="h-12"
                  />
                </div>
              )}
            </div>
          </motion.div>
        );

      case 'skills':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 mx-auto">
              <Target className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Your Skills</h2>
            <p className="text-muted-foreground mb-6 text-center">
              Select skills that best describe your expertise
            </p>
            
            <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto pb-4">
              {SKILLS.map((skill) => (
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
              <p className="text-sm text-muted-foreground mt-4 text-center">
                {formData.skills.length} skill{formData.skills.length > 1 ? 's' : ''} selected
              </p>
            )}
          </motion.div>
        );

      case 'industry':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 mx-auto">
              <Briefcase className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Your Industry</h2>
            <p className="text-muted-foreground mb-6 text-center">
              What industry do you work in or are interested in?
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              {INDUSTRIES.map((industry) => (
                <button
                  key={industry}
                  onClick={() => setFormData((prev) => ({ ...prev, industry }))}
                  className={cn(
                    'p-4 rounded-xl text-sm font-medium transition-all text-left',
                    formData.industry === industry
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/50 text-foreground hover:bg-muted'
                  )}
                >
                  {industry}
                </button>
              ))}
            </div>
          </motion.div>
        );

      case 'experience':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 mx-auto">
              <Clock className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Experience Level</h2>
            <p className="text-muted-foreground mb-6 text-center">
              How much professional experience do you have?
            </p>
            
            <div className="space-y-3">
              {EXPERIENCE_LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => setFormData((prev) => ({ ...prev, experience: level }))}
                  className={cn(
                    'w-full p-4 rounded-xl text-left font-medium transition-all',
                    formData.experience === level
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/50 text-foreground hover:bg-muted'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </motion.div>
        );

      case 'status':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 mx-auto">
              <Target className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Your Status</h2>
            <p className="text-muted-foreground mb-6 text-center">
              What describes your current professional situation?
            </p>
            
            <div className="space-y-3">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  onClick={() => setFormData((prev) => ({ ...prev, status }))}
                  className={cn(
                    'w-full p-4 rounded-xl text-left font-medium transition-all',
                    formData.status === status
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/50 text-foreground hover:bg-muted'
                  )}
                >
                  {status}
                </button>
              ))}
            </div>
          </motion.div>
        );

      case 'complete':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', damping: 10 }}
              className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center mb-6"
            >
              <Sparkles className="w-10 h-10 text-success" />
            </motion.div>
            <h2 className="text-2xl font-bold text-foreground mb-3">You're All Set!</h2>
            <p className="text-muted-foreground mb-8 max-w-sm">
              Your profile is ready. Start discovering professionals and join communities that match your skills.
            </p>
            
            <div className="card-elevated p-4 w-full max-w-sm mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="font-bold text-primary">
                    {(formData.isAnonymous ? formData.alias : formData.name).slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">
                    {formData.isAnonymous ? formData.alias : formData.name}
                  </p>
                  <p className="text-sm text-muted-foreground">{formData.industry}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.skills.slice(0, 3).map((skill) => (
                  <span key={skill} className="skill-tag text-xs">{skill}</span>
                ))}
                {formData.skills.length > 3 && (
                  <span className="skill-tag text-xs bg-muted text-muted-foreground">
                    +{formData.skills.length - 3}
                  </span>
                )}
              </div>
            </div>
            
            <Button onClick={handleComplete} className="btn-gradient-primary w-full max-w-sm h-12">
              Start Discovering
            </Button>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress bar */}
      {currentStep !== 'welcome' && currentStep !== 'complete' && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-muted z-50">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-6 pb-8">
        <div className="max-w-md mx-auto flex items-center gap-4">
          {currentStep !== 'welcome' && currentStep !== 'complete' && (
            <Button variant="ghost" onClick={prevStep} className="h-12">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          )}
          
          {currentStep !== 'complete' && (
            <>
              <Button
                onClick={nextStep}
                disabled={!canProceed()}
                className={cn('flex-1 h-12', canProceed() && 'btn-gradient-primary')}
              >
                {currentStep === 'welcome' ? 'Get Started' : 'Continue'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
              
              {currentStep !== 'welcome' && currentStep !== 'identity' && (
                <Button variant="ghost" onClick={skip} className="h-12 text-muted-foreground">
                  Skip
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
