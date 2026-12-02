/**
 * Icônes de la plateforme : un seul point d'entrée pour les deux applications.
 * Bibliothèque : Iconoir (MIT), tracé à main levée, volontairement éloigné
 * des jeux d'icônes que tout le monde utilise. Changer de bibliothèque =
 * modifier ce fichier, jamais les écrans.
 *
 * Les noms d'export gardent la forme `…Icon` ; ils décrivent le sens
 * (« TrashIcon »), pas la source.
 */
import type { ComponentType, SVGProps } from "react"
import {
  Archive as IArchive,
  ArrowDown as IArrowDown,
  ArrowDownRight as IArrowDownRight,
  ArrowLeft as IArrowLeft,
  ArrowRight as IArrowRight,
  ArrowUp as IArrowUp,
  ArrowUpRight as IArrowUpRight,
  Attachment as IAttachment,
  BellNotification as IBellNotification,
  Bold as IBold,
  Book as IBook,
  Calendar as ICalendar,
  ChatBubble as IChatBubble,
  ChatBubbleEmpty as IChatBubbleEmpty,
  Check as ICheck,
  CheckCircle as ICheckCircle,
  CheckSquare as ICheckSquare,
  Code as ICode,
  Community as ICommunity,
  Compass as ICompass,
  ControlSlider as IControlSlider,
  Copy as ICopy,
  CursorPointer as ICursorPointer,
  Dashboard as IDashboard,
  Donate as IDonate,
  Drag as IDrag,
  EditPencil as IEditPencil,
  Eye as IEye,
  Flash as IFlash,
  FloppyDisk as IFloppyDisk,
  Folder as IFolder,
  FolderPlus as IFolderPlus,
  GraduationCap as IGraduationCap,
  Group as IGroup,
  Home as IHome,
  InfoCircle as IInfoCircle,
  Italic as IItalic,
  Journal as IJournal,
  Link as ILink,
  List as IList,
  LogIn as ILogIn,
  LogOut as ILogOut,
  Mail as IMail,
  MailIn as IMailIn,
  MailOpen as IMailOpen,
  MapPin as IMapPin,
  MediaImage as IMediaImage,
  MediaImagePlus as IMediaImagePlus,
  MediaVideo as IMediaVideo,
  Megaphone as IMegaphone,
  Menu as IMenu,
  Minus as IMinus,
  NavArrowDown as INavArrowDown,
  NavArrowLeft as INavArrowLeft,
  NavArrowRight as INavArrowRight,
  NavArrowUp as INavArrowUp,
  NumberedListLeft as INumberedListLeft,
  Page as IPage,
  Pause as IPause,
  Play as IPlay,
  Phone as IPhone,
  Plus as IPlus,
  Quote as IQuote,
  RefreshDouble as IRefreshDouble,
  Reply as IReply,
  Rocket as IRocket,
  Search as ISearch,
  Send as ISend,
  Square as ISquare,
  Star as IStar,
  Suitcase as ISuitcase,
  Table as ITable,
  TextSize as ITextSize,
  Trash as ITrash,
  Upload as IUpload,
  UserPlus as IUserPlus,
  ViewColumns3 as IViewColumns3,
  WarningCircle as IWarningCircle,
  WarningTriangle as IWarningTriangle,
  Xmark as IXmark,
  XmarkCircle as IXmarkCircle,
} from "iconoir-react"

export type IconType = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number | string }>

export const AlertTriangleIcon: IconType = IWarningTriangle
export const ArchiveIcon: IconType = IArchive
export const PauseIcon: IconType = IPause
export const PlayIcon: IconType = IPlay
export const ArrowDownIcon: IconType = IArrowDown
export const ArrowDownRightIcon: IconType = IArrowDownRight
export const ArrowLeftIcon: IconType = IArrowLeft
export const ArrowRightIcon: IconType = IArrowRight
export const ArrowUpIcon: IconType = IArrowUp
export const ArrowUpRightIcon: IconType = IArrowUpRight
export const BellRingIcon: IconType = IBellNotification
export const BoldIcon: IconType = IBold
export const BookOpenIcon: IconType = IBook
export const BriefcaseIcon: IconType = ISuitcase
export const CalendarDaysIcon: IconType = ICalendar
export const CheckIcon: IconType = ICheck
export const CheckCircle2Icon: IconType = ICheckCircle
export const CheckSquareIcon: IconType = ICheckSquare
export const ChevronDownIcon: IconType = INavArrowDown
export const ChevronLeftIcon: IconType = INavArrowLeft
export const ChevronRightIcon: IconType = INavArrowRight
export const ChevronUpIcon: IconType = INavArrowUp
export const CircleAlertIcon: IconType = IWarningCircle
export const CircleCheckIcon: IconType = ICheckCircle
export const Code2Icon: IconType = ICode
export const Columns3Icon: IconType = IViewColumns3
export const CompassIcon: IconType = ICompass
export const CopyIcon: IconType = ICopy
export const EyeIcon: IconType = IEye
export const FileTextIcon: IconType = IPage
export const FolderIcon: IconType = IFolder
export const FolderOpenIcon: IconType = IFolder
export const FolderPlusIcon: IconType = IFolderPlus
export const GraduationCapIcon: IconType = IGraduationCap
export const GripVerticalIcon: IconType = IDrag
export const HandHeartIcon: IconType = IDonate
export const HandshakeIcon: IconType = ICommunity
export const HeartHandshakeIcon: IconType = ICommunity
export const HouseIcon: IconType = IHome
export const ImageIcon: IconType = IMediaImage
export const ImagePlusIcon: IconType = IMediaImagePlus
export const InboxIcon: IconType = IArchive
export const InfoIcon: IconType = IInfoCircle
export const ItalicIcon: IconType = IItalic
export const LayoutDashboardIcon: IconType = IDashboard
export const LinkIcon: IconType = ILink
export const Link2Icon: IconType = ILink
export const ListIcon: IconType = IList
export const ListOrderedIcon: IconType = INumberedListLeft
export const LogInIcon: IconType = ILogIn
export const LogOutIcon: IconType = ILogOut
export const MailIcon: IconType = IMail
export const MailOpenIcon: IconType = IMailOpen
export const MailPlusIcon: IconType = IMailIn
export const MapPinIcon: IconType = IMapPin
export const MegaphoneIcon: IconType = IMegaphone
export const MenuIcon: IconType = IMenu
export const MessageCircleIcon: IconType = IChatBubble
export const MessageSquareIcon: IconType = IChatBubbleEmpty
export const MinusIcon: IconType = IMinus
export const MousePointerClickIcon: IconType = ICursorPointer
export const NewspaperIcon: IconType = IJournal
export const OctagonXIcon: IconType = IXmarkCircle
export const PaperclipIcon: IconType = IAttachment
export const PenLineIcon: IconType = IEditPencil
export const PencilIcon: IconType = IEditPencil
export const PencilLineIcon: IconType = IEditPencil
export const PhoneIcon: IconType = IPhone
export const PlusIcon: IconType = IPlus
export const QuoteIcon: IconType = IQuote
export const RefreshCwIcon: IconType = IRefreshDouble
export const ReplyIcon: IconType = IReply
export const RocketIcon: IconType = IRocket
export const SaveIcon: IconType = IFloppyDisk
export const SearchIcon: IconType = ISearch
export const SendIcon: IconType = ISend
export const SlidersHorizontalIcon: IconType = IControlSlider
export const SquareIcon: IconType = ISquare
export const StarIcon: IconType = IStar
export const TableIcon: IconType = ITable
export const Trash2Icon: IconType = ITrash
export const TriangleAlertIcon: IconType = IWarningTriangle
export const TypeIcon: IconType = ITextSize
export const UploadIcon: IconType = IUpload
export const UserPlusIcon: IconType = IUserPlus
export const UsersIcon: IconType = IGroup
export const VideoIcon: IconType = IMediaVideo
export const XIcon: IconType = IXmark
export const ZapIcon: IconType = IFlash

/** Titres de niveau 2 et 3 (éditeur) : le libellé « H2 » / « H3 » est plus clair qu'un pictogramme. */
function headingIcon(level: 2 | 3): IconType {
  return function HeadingLevelIcon(props) {
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden {...props}>
        <text x="12" y="16.5" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          H{level}
        </text>
      </svg>
    )
  }
}
export const Heading2Icon = headingIcon(2)
export const Heading3Icon = headingIcon(3)

/** Indicateur d'attente : arc de cercle (à faire tourner avec `animate-spin`). */
export const LoaderCircleIcon: IconType = function LoaderCircleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden {...props}>
      <path d="M21 12a9 9 0 1 1-6.2-8.56" />
    </svg>
  )
}
export const Loader2Icon = LoaderCircleIcon
