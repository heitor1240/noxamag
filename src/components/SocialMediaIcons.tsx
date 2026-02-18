import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaTiktok,
  FaPinterest,
} from 'react-icons/fa';
import { SocialMedia } from '@/hooks/useCompanies';

interface SocialMediaIconsProps {
  socialMedia: SocialMedia;
  className?: string;
}

export function SocialMediaIcons({ socialMedia, className = '' }: SocialMediaIconsProps) {
  const socialLinks = [
    { key: 'facebook', url: socialMedia.facebook, Icon: FaFacebook, label: 'Facebook' },
    { key: 'instagram', url: socialMedia.instagram, Icon: FaInstagram, label: 'Instagram' },
    { key: 'linkedin', url: socialMedia.linkedin, Icon: FaLinkedin, label: 'LinkedIn' },
    { key: 'youtube', url: socialMedia.youtube, Icon: FaYoutube, label: 'YouTube' },
    { key: 'tiktok', url: socialMedia.tiktok, Icon: FaTiktok, label: 'TikTok' },
    { key: 'pinterest', url: socialMedia.pinterest, Icon: FaPinterest, label: 'Pinterest' },
  ].filter((link) => link.url);

  if (socialLinks.length === 0) return null;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {socialLinks.map(({ key, url, Icon, label }) => (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary transition-colors"
          aria-label={label}
        >
          <Icon className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
}
