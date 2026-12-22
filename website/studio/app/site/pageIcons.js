/** The icons website/site.pages.js can name. */
import { Home, Clapperboard, BookOpen, Share2, FileText, Mail, Users, Image, Newspaper } from 'lucide-react';

const ICONS = { home: Home, film: Clapperboard, book: BookOpen, share: Share2, page: FileText, mail: Mail, people: Users, image: Image, news: Newspaper };

export const pageIcon = (page) => ICONS[page.icon] || FileText;
