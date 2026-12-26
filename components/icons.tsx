import { Tent as OutlineTent } from "@keyline-icons/react";
import { Tent as SolidTent } from "@keyline-icons/react/fill";
import {
  IdCard as SolidAddressBook,
  PlaneTakeoff as SolidAirplaneTilt,
  ArrowRight as SolidArrowRight,
  Bell as SolidBell,
  Bookmark as SolidBookmarkSimple,
  Buildings as SolidBuildings,
  Calendar as SolidCalendarBlank,
  Camera as SolidCamera,
  Car as SolidCar,
  ChevronDown as SolidCaretDown,
  ChevronUp as SolidCaretUp,
  MessageSquare as SolidChat,
  Message as SolidChatCircle,
  Check as SolidCheck,
  CircleCheck as SolidCheckCircle,
  Code as SolidCode,
  Coffee as SolidCoffee,
  Film as SolidFilmSlate,
  Flag as SolidFlag,
  Gamepad as SolidGameController,
  Globe as SolidGlobe,
  Heart as SolidHeart,
  Info as SolidInfo,
  Laptop as SolidLaptop,
  MapPin as SolidMapPin,
  Megaphone as SolidMegaphone,
  MountainSnow as SolidMountains,
  Palette as SolidPalette,
  Play as SolidPlay,
  Scale as SolidScales,
  Share2 as SolidShareNetwork,
  ShieldCheck as SolidShieldCheck,
  ShoppingBag as SolidShoppingBag,
  SoccerBall as SolidSoccerBall,
  Star as SolidStar,
  Store as SolidStorefront,
  Shirt as SolidTShirt,
  ThumbsUp as SolidThumbsUp,
  Language as SolidTranslate,
  Bin as SolidTrash,
  Truck as SolidTruck,
  CircleUser as SolidUserCircle,
  UserMinus as SolidUserMinus,
  UserPlus as SolidUserPlus,
  Users as SolidUsers,
  Warehouse as SolidWarehouse,
  CircleAlert as SolidWarningCircle,
  Wrench as SolidWrench,
  X as SolidX,
} from '@keyline-icons/react/fill';
import {
  IdCard as OutlineAddressBook,
  PlaneTakeoff as OutlineAirplaneTilt,
  ArrowRight as OutlineArrowRight,
  Bell as OutlineBell,
  Bookmark as OutlineBookmarkSimple,
  Buildings as OutlineBuildings,
  Calendar as OutlineCalendarBlank,
  Camera as OutlineCamera,
  Car as OutlineCar,
  ChevronDown as OutlineCaretDown,
  ChevronUp as OutlineCaretUp,
  MessageSquare as OutlineChat,
  Message as OutlineChatCircle,
  Check as OutlineCheck,
  CircleCheck as OutlineCheckCircle,
  Code as OutlineCode,
  Coffee as OutlineCoffee,
  Film as OutlineFilmSlate,
  Flag as OutlineFlag,
  Gamepad as OutlineGameController,
  Globe as OutlineGlobe,
  Heart as OutlineHeart,
  Info as OutlineInfo,
  Laptop as OutlineLaptop,
  MapPin as OutlineMapPin,
  Megaphone as OutlineMegaphone,
  MountainSnow as OutlineMountains,
  Palette as OutlinePalette,
  Play as OutlinePlay,
  Scale as OutlineScales,
  Share2 as OutlineShareNetwork,
  ShieldCheck as OutlineShieldCheck,
  ShoppingBag as OutlineShoppingBag,
  SoccerBall as OutlineSoccerBall,
  Star as OutlineStar,
  Store as OutlineStorefront,
  Shirt as OutlineTShirt,
  ThumbsUp as OutlineThumbsUp,
  Language as OutlineTranslate,
  Bin as OutlineTrash,
  Truck as OutlineTruck,
  CircleUser as OutlineUserCircle,
  UserMinus as OutlineUserMinus,
  UserPlus as OutlineUserPlus,
  Users as OutlineUsers,
  Warehouse as OutlineWarehouse,
  CircleAlert as OutlineWarningCircle,
  Wrench as OutlineWrench,
  X as OutlineX,
} from '@keyline-icons/react';
import type { ComponentType } from 'react';
import type { IconProps } from '@keyline-icons/react';

// Preserve the active and emphasized states used by shared UI controls.
type StyledIconProps = IconProps & { weight?: 'regular' | 'bold' | 'fill' };

function withWeight(
  Outline: ComponentType<IconProps>,
  Solid: ComponentType<IconProps>,
) {
  return function StyledIcon({
    weight = 'regular',
    ...props
  }: StyledIconProps) {
    if (weight === 'fill') return <Solid {...props} />;
    return (
      <Outline {...(weight === 'bold' && { strokeWidth: 2.5 })} {...props} />
    );
  };
}

export {
  CornerLeftUp as ArrowBendUpLeft,
  ArrowLeft,
  SquareArrowOutUpRight as ArrowSquareOut,
  Newspaper as Article,
  Bed,
  BookOpen,
  BookOpenText as Books,
  Bus,
  ChevronLeft as CaretLeft,
  ChevronRight as CaretRight,
  ChartLineUp,
  Compass,
  Cookie,
  Copy,
  Droplet as Drop,
  FileText,
  Save as FloppyDisk,
  Folder,
  Utensils as ForkKnife,
  Settings as Gear,
  GraduationCap,
  House,
  House as HouseLine,
  HouseSimple,
  IdCard as IdentificationCard,
  Image as ImageSquare,
  Zap as Lightning,
  Link as LinkSimple,
  Menu as List,
  List as ListBullets,
  Lock,
  Search as MagnifyingGlass,
  Map as MapTrifold,
  Moon,
  SquarePen as NotePencil,
  Paintbrush as PaintBrush,
  Pen,
  Pen as PenNib,
  Mail,
  PhoneCall,
  Plus,
  CirclePlus as PlusCircle,
  Ruler,
  BadgeCheck as SealCheck,
  ShowerHead as Shower,
  LogOut as SignOut,
  SlidersVertical as Sliders,
  SlidersHorizontal,
  VolumeX as SpeakerSlash,
  LoaderCircle as SpinnerGap,
  Sun,
  TrafficCone as TrafficSign,
  Inbox as Tray,
  TreeDeciduous as Tree,
  User,
  SquareUser as UserSquare,
  Users3 as UsersThree,
  TriangleAlert as Warning,
  Wind,
} from '@keyline-icons/react';

export const AddressBook = withWeight(OutlineAddressBook, SolidAddressBook);
export const AirplaneTilt = withWeight(OutlineAirplaneTilt, SolidAirplaneTilt);
export const ArrowRight = withWeight(OutlineArrowRight, SolidArrowRight);
export const Bell = withWeight(OutlineBell, SolidBell);
export const BookmarkSimple = withWeight(
  OutlineBookmarkSimple,
  SolidBookmarkSimple,
);
export const Buildings = withWeight(OutlineBuildings, SolidBuildings);
export const CalendarBlank = withWeight(
  OutlineCalendarBlank,
  SolidCalendarBlank,
);
export const Camera = withWeight(OutlineCamera, SolidCamera);
export const Car = withWeight(OutlineCar, SolidCar);
export const CaretDown = withWeight(OutlineCaretDown, SolidCaretDown);
export const CaretUp = withWeight(OutlineCaretUp, SolidCaretUp);
export const Chat = withWeight(OutlineChat, SolidChat);
export const ChatCircle = withWeight(OutlineChatCircle, SolidChatCircle);
export const Check = withWeight(OutlineCheck, SolidCheck);
export const CheckCircle = withWeight(OutlineCheckCircle, SolidCheckCircle);
export const Code = withWeight(OutlineCode, SolidCode);
export const Coffee = withWeight(OutlineCoffee, SolidCoffee);
export const FilmSlate = withWeight(OutlineFilmSlate, SolidFilmSlate);
export const Flag = withWeight(OutlineFlag, SolidFlag);
export const GameController = withWeight(
  OutlineGameController,
  SolidGameController,
);
export const Globe = withWeight(OutlineGlobe, SolidGlobe);
export const Heart = withWeight(OutlineHeart, SolidHeart);
export const Info = withWeight(OutlineInfo, SolidInfo);
export const Laptop = withWeight(OutlineLaptop, SolidLaptop);
export const MapPin = withWeight(OutlineMapPin, SolidMapPin);
export const Megaphone = withWeight(OutlineMegaphone, SolidMegaphone);
export const Mountains = withWeight(OutlineMountains, SolidMountains);
export const Palette = withWeight(OutlinePalette, SolidPalette);
export const Play = withWeight(OutlinePlay, SolidPlay);
export const Scales = withWeight(OutlineScales, SolidScales);
export const ShareNetwork = withWeight(OutlineShareNetwork, SolidShareNetwork);
export const ShieldCheck = withWeight(OutlineShieldCheck, SolidShieldCheck);
export const ShoppingBag = withWeight(OutlineShoppingBag, SolidShoppingBag);
export const SoccerBall = withWeight(OutlineSoccerBall, SolidSoccerBall);
export const Star = withWeight(OutlineStar, SolidStar);
export const Storefront = withWeight(OutlineStorefront, SolidStorefront);
export const TShirt = withWeight(OutlineTShirt, SolidTShirt);
export const ThumbsUp = withWeight(OutlineThumbsUp, SolidThumbsUp);
export const Translate = withWeight(OutlineTranslate, SolidTranslate);
export const Trash = withWeight(OutlineTrash, SolidTrash);
export const Truck = withWeight(OutlineTruck, SolidTruck);
export const UserCircle = withWeight(OutlineUserCircle, SolidUserCircle);
export const UserMinus = withWeight(OutlineUserMinus, SolidUserMinus);
export const UserPlus = withWeight(OutlineUserPlus, SolidUserPlus);
export const Users = withWeight(OutlineUsers, SolidUsers);
export const Warehouse = withWeight(OutlineWarehouse, SolidWarehouse);
export const WarningCircle = withWeight(
  OutlineWarningCircle,
  SolidWarningCircle,
);
export const Wrench = withWeight(OutlineWrench, SolidWrench);
export const X = withWeight(OutlineX, SolidX);
export const Tent = withWeight(OutlineTent, SolidTent);
