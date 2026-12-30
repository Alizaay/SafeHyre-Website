import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

const ICONS = {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
};

export function iconFor(name, fallback = ShieldCheck) {
  return ICONS[name] || fallback;
}
