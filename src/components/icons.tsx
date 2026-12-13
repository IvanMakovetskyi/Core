import { createContext, useContext } from "react";
import * as Lucide from "lucide-react";
import type { Icon } from "@phosphor-icons/react";
import { SquaresFourIcon } from "@phosphor-icons/react/dist/csr/SquaresFour";
import { TrayArrowDownIcon } from "@phosphor-icons/react/dist/csr/TrayArrowDown";
import { CheckSquareOffsetIcon } from "@phosphor-icons/react/dist/csr/CheckSquareOffset";
import { BellRingingIcon } from "@phosphor-icons/react/dist/csr/BellRinging";
import { CalendarDotsIcon } from "@phosphor-icons/react/dist/csr/CalendarDots";
import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";
import { GraphIcon } from "@phosphor-icons/react/dist/csr/Graph";
import { WalletIcon } from "@phosphor-icons/react/dist/csr/Wallet";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { WaveformIcon } from "@phosphor-icons/react/dist/csr/Waveform";
import { GearSixIcon } from "@phosphor-icons/react/dist/csr/GearSix";
import { ListIcon } from "@phosphor-icons/react/dist/csr/List";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { BellIcon } from "@phosphor-icons/react/dist/csr/Bell";
import { DatabaseIcon } from "@phosphor-icons/react/dist/csr/Database";
import { SidebarSimpleIcon } from "@phosphor-icons/react/dist/csr/SidebarSimple";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { MinusIcon } from "@phosphor-icons/react/dist/csr/Minus";
import { CornersOutIcon } from "@phosphor-icons/react/dist/csr/CornersOut";
import { TerminalWindowIcon } from "@phosphor-icons/react/dist/csr/TerminalWindow";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/csr/PaperPlaneTilt";
import { ArchiveIcon } from "@phosphor-icons/react/dist/csr/Archive";
import { PaperclipIcon } from "@phosphor-icons/react/dist/csr/Paperclip";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { ChecksIcon } from "@phosphor-icons/react/dist/csr/Checks";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { FlagIcon } from "@phosphor-icons/react/dist/csr/Flag";
import { CrosshairIcon } from "@phosphor-icons/react/dist/csr/Crosshair";
import { PlanetIcon } from "@phosphor-icons/react/dist/csr/Planet";
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun";
import { ArrowElbowDownLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowElbowDownLeft";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { AlarmIcon } from "@phosphor-icons/react/dist/csr/Alarm";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { CodeIcon } from "@phosphor-icons/react/dist/csr/Code";
import { BrainIcon } from "@phosphor-icons/react/dist/csr/Brain";
import { HeartbeatIcon } from "@phosphor-icons/react/dist/csr/Heartbeat";
import { HouseIcon } from "@phosphor-icons/react/dist/csr/House";
import { UsersThreeIcon } from "@phosphor-icons/react/dist/csr/UsersThree";
import { ChartBarHorizontalIcon } from "@phosphor-icons/react/dist/csr/ChartBarHorizontal";
import { StackIcon } from "@phosphor-icons/react/dist/csr/Stack";
import { PulseIcon } from "@phosphor-icons/react/dist/csr/Pulse";
import { MoonIcon } from "@phosphor-icons/react/dist/csr/Moon";
import { TimerIcon } from "@phosphor-icons/react/dist/csr/Timer";
import { NotePencilIcon } from "@phosphor-icons/react/dist/csr/NotePencil";
import { CalendarPlusIcon } from "@phosphor-icons/react/dist/csr/CalendarPlus";
import { ListPlusIcon } from "@phosphor-icons/react/dist/csr/ListPlus";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { BookOpenTextIcon } from "@phosphor-icons/react/dist/csr/BookOpenText";

export const IconFamily = createContext<"Lucide" | "Phosphor">("Phosphor");
export type AppIcon = ReturnType<typeof pair>;

function pair(Outline: Lucide.LucideIcon, Duotone: Icon) {
  return function SymbolIcon({ className = "" }: { className?: string }) {
    const family = useContext(IconFamily);
    const classes = "orbit-icon " + className;
    return family === "Phosphor" ? (
      <Duotone aria-hidden="true" className={classes} weight="duotone" />
    ) : (
      <Outline aria-hidden="true" className={classes} />
    );
  };
}

export const LayoutDashboard = pair(Lucide.LayoutDashboard, SquaresFourIcon);
export const Inbox = pair(Lucide.Inbox, TrayArrowDownIcon);
export const SquareCheckBig = pair(
  Lucide.SquareCheckBig,
  CheckSquareOffsetIcon,
);
export const BellRing = pair(Lucide.BellRing, BellRingingIcon);
export const CalendarDays = pair(Lucide.CalendarDays, CalendarDotsIcon);
export const BookOpen = pair(Lucide.BookOpen, BooksIcon);
export const Network = pair(Lucide.Network, GraphIcon);
export const Wallet = pair(Lucide.Wallet, WalletIcon);
export const ChartNoAxesCombined = pair(
  Lucide.ChartNoAxesCombined,
  ChartLineUpIcon,
);
export const AudioLines = pair(Lucide.AudioLines, WaveformIcon);
export const Settings2 = pair(Lucide.Settings2, GearSixIcon);
export const Menu = pair(Lucide.Menu, ListIcon);
export const Search = pair(Lucide.Search, MagnifyingGlassIcon);
export const Bell = pair(Lucide.Bell, BellIcon);
export const Database = pair(Lucide.Database, DatabaseIcon);
export const PanelLeft = pair(Lucide.PanelLeft, SidebarSimpleIcon);
export const ChevronRight = pair(Lucide.ChevronRight, CaretRightIcon);
export const X = pair(Lucide.X, XIcon);
export const Plus = pair(Lucide.Plus, PlusIcon);
export const Trash2 = pair(Lucide.Trash2, TrashIcon);
export const Minus = pair(Lucide.Minus, MinusIcon);
export const Maximize = pair(Lucide.Maximize, CornersOutIcon);
export const Terminal = pair(Lucide.Terminal, TerminalWindowIcon);
export const Send = pair(Lucide.Send, PaperPlaneTiltIcon);
export const Archive = pair(Lucide.Archive, ArchiveIcon);
export const Paperclip = pair(Lucide.Paperclip, PaperclipIcon);
export const ChevronLeft = pair(Lucide.ChevronLeft, CaretLeftIcon);
export const ArrowUpRight = pair(Lucide.ArrowUpRight, ArrowUpRightIcon);
export const ChartNoAxesColumn = pair(Lucide.ChartNoAxesColumn, ChartBarIcon);
export const CheckCheck = pair(Lucide.CheckCheck, ChecksIcon);
export const Clock3 = pair(Lucide.Clock3, ClockIcon);
export const Flag = pair(Lucide.Flag, FlagIcon);
export const Focus = pair(Lucide.Focus, CrosshairIcon);
export const Orbit = pair(Lucide.Orbit, PlanetIcon);
export const Sun = pair(Lucide.Sun, SunIcon);
export const CornerDownLeft = pair(
  Lucide.CornerDownLeft,
  ArrowElbowDownLeftIcon,
);
export const Check = pair(Lucide.Check, CheckIcon);
export const AlarmClock = pair(Lucide.AlarmClock, AlarmIcon);
export const RefreshCw = pair(Lucide.RefreshCw, ArrowsClockwiseIcon);
export const Mic = pair(Lucide.Mic, MicrophoneIcon);
export const Square = pair(Lucide.Square, StopIcon);
export const Code2 = pair(Lucide.Code2, CodeIcon);
export const Brain = pair(Lucide.Brain, BrainIcon);
export const HeartPulse = pair(Lucide.HeartPulse, HeartbeatIcon);
export const House = pair(Lucide.House, HouseIcon);
export const Users = pair(Lucide.Users, UsersThreeIcon);
export const ChartColumn = pair(Lucide.ChartColumn, ChartBarHorizontalIcon);
export const Layers3 = pair(Lucide.Layers3, StackIcon);
export const Activity = pair(Lucide.Activity, PulseIcon);
export const Moon = pair(Lucide.Moon, MoonIcon);
export const Timer = pair(Lucide.Timer, TimerIcon);
export const FilePlus = pair(Lucide.FilePlus, NotePencilIcon);
export const CalendarPlus = pair(Lucide.CalendarPlus, CalendarPlusIcon);
export const ListPlus = pair(Lucide.ListPlus, ListPlusIcon);
export const Zap = pair(Lucide.Zap, LightningIcon);
export const ChartSpline = pair(Lucide.ChartSpline, ChartLineIcon);
export const BookOpenCheck = pair(Lucide.BookOpenCheck, BookOpenTextIcon);
