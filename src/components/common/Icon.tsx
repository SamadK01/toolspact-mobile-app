import React from 'react';
import Svg, { Path, Rect, Circle, Polyline, Line, Polygon } from 'react-native-svg';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, color = '#FFFFFF' }) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: '2',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'search':
      return (
        <Svg {...common}>
          <Circle cx="11" cy="11" r="8" />
          <Path d="m21 21-4.3-4.3" />
        </Svg>
      );
    case 'star':
      return (
        <Svg {...common}>
          <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </Svg>
      );
    case 'star-filled':
      return (
        <Svg {...common} fill={color}>
          <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </Svg>
      );
    case 'sun':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="4" />
          <Line x1="12" y1="2" x2="12" y2="4" />
          <Line x1="12" y1="20" x2="12" y2="22" />
          <Line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
          <Line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
          <Line x1="2" y1="12" x2="4" y2="12" />
          <Line x1="20" y1="12" x2="22" y2="12" />
          <Line x1="6.34" y1="17.66" x2="4.93" y2="19.07" />
          <Line x1="19.07" y1="4.93" x2="17.66" y2="6.34" />
        </Svg>
      );
    case 'moon':
      return (
        <Svg {...common}>
          <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </Svg>
      );
    case 'home':
      return (
        <Svg {...common}>
          <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Polyline points="9 22 9 12 15 12 15 22" />
        </Svg>
      );
    case 'grid':
      return (
        <Svg {...common}>
          <Rect x="3" y="3" width="7" height="7" rx="1" />
          <Rect x="14" y="3" width="7" height="7" rx="1" />
          <Rect x="14" y="14" width="7" height="7" rx="1" />
          <Rect x="3" y="14" width="7" height="7" rx="1" />
        </Svg>
      );
    case 'settings':
      return (
        <Svg {...common}>
          <Path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <Circle cx="12" cy="12" r="3" />
        </Svg>
      );
    case 'download':
      return (
        <Svg {...common}>
          <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <Polyline points="7 10 12 15 17 10" />
          <Line x1="12" y1="15" x2="12" y2="3" />
        </Svg>
      );
    case 'share':
      return (
        <Svg {...common}>
          <Circle cx="18" cy="5" r="3" />
          <Circle cx="6" cy="12" r="3" />
          <Circle cx="18" cy="19" r="3" />
          <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </Svg>
      );
    case 'brackets':
    case 'code':
      return (
        <Svg {...common}>
          <Polyline points="16 18 22 12 16 6" />
          <Polyline points="8 6 2 12 8 18" />
        </Svg>
      );
    case 'binary':
      return (
        <Svg {...common}>
          <Rect x="14" y="4" width="4" height="6" rx="2" />
          <Rect x="6" y="14" width="4" height="6" rx="2" />
          <Path d="M6 4h4v6H6zM14 14h4v6h-4z" />
        </Svg>
      );
    case 'hash':
      return (
        <Svg {...common}>
          <Line x1="4" y1="9" x2="20" y2="9" />
          <Line x1="4" y1="15" x2="20" y2="15" />
          <Line x1="10" y1="3" x2="8" y2="21" />
          <Line x1="16" y1="3" x2="14" y2="21" />
        </Svg>
      );
    case 'markdown':
      return (
        <Svg {...common}>
          <Rect x="3" y="5" width="18" height="14" rx="2" />
          <Path d="M7 15V9l3 3 3-3v6M17 9v6l2-2M17 15l-2-2" />
        </Svg>
      );
    case 'app-window':
      return (
        <Svg {...common}>
          <Rect x="2" y="4" width="20" height="16" rx="2" />
          <Line x1="2" y1="9" x2="22" y2="9" />
          <Line x1="6" y1="6.5" x2="6.01" y2="6.5" />
          <Line x1="10" y1="6.5" x2="10.01" y2="6.5" />
        </Svg>
      );
    case 'image':
      return (
        <Svg {...common}>
          <Rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <Circle cx="8.5" cy="8.5" r="1.5" />
          <Polyline points="21 15 16 10 5 21" />
        </Svg>
      );
    case 'minimize':
      return (
        <Svg {...common}>
          <Polyline points="4 14 10 14 10 20" />
          <Polyline points="20 10 14 10 14 4" />
          <Line x1="14" y1="10" x2="21" y2="3" />
          <Line x1="3" y1="21" x2="10" y2="14" />
        </Svg>
      );
    case 'scissors':
      return (
        <Svg {...common}>
          <Circle cx="6" cy="6" r="3" />
          <Circle cx="6" cy="18" r="3" />
          <Line x1="20" y1="4" x2="8.12" y2="15.88" />
          <Line x1="14.47" y1="14.48" x2="20" y2="20" />
          <Line x1="8.12" y1="8.12" x2="12" y2="12" />
        </Svg>
      );
    case 'layers':
      return (
        <Svg {...common}>
          <Polygon points="12 2 2 7 12 12 22 7 12 2" />
          <Polyline points="2 17 12 22 22 17" />
          <Polyline points="2 12 12 17 22 12" />
        </Svg>
      );
    case 'crop':
      return (
        <Svg {...common}>
          <Path d="M6.13 1L6 16a2 2 0 0 0 2 2h15" />
          <Path d="M1 6.13L16 6a2 2 0 0 1 2 2v15" />
        </Svg>
      );
    case 'wand':
      return (
        <Svg {...common}>
          <Path d="M15 4V2" />
          <Path d="M15 16v-2" />
          <Path d="M8 9h2" />
          <Path d="M20 9h2" />
          <Path d="M17.8 11.8 19 13" />
          <Path d="M15 9h0" />
          <Path d="M17.8 6.2 19 5" />
          <Path d="m3 21 9-9" />
          <Path d="M12.2 6.2 11 5" />
        </Svg>
      );
    case 'film':
      return (
        <Svg {...common}>
          <Rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
          <Line x1="7" y1="2" x2="7" y2="22" />
          <Line x1="17" y1="2" x2="17" y2="22" />
          <Line x1="2" y1="12" x2="22" y2="12" />
          <Line x1="2" y1="7" x2="7" y2="7" />
          <Line x1="2" y1="17" x2="7" y2="17" />
          <Line x1="17" y1="17" x2="22" y2="17" />
          <Line x1="17" y1="7" x2="22" y2="7" />
        </Svg>
      );
    case 'palette':
      return (
        <Svg {...common}>
          <Circle cx="13.5" cy="6.5" r=".5" fill={color} />
          <Circle cx="17.5" cy="10.5" r=".5" fill={color} />
          <Circle cx="8.5" cy="7.5" r=".5" fill={color} />
          <Circle cx="6.5" cy="12.5" r=".5" fill={color} />
          <Path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </Svg>
      );
    case 'video':
      return (
        <Svg {...common}>
          <Polygon points="23 7 16 12 23 17 23 7" />
          <Rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </Svg>
      );
    case 'file-text':
      return (
        <Svg {...common}>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Polyline points="14 2 14 8 20 8" />
          <Line x1="16" y1="13" x2="8" y2="13" />
          <Line x1="16" y1="17" x2="8" y2="17" />
          <Polyline points="10 9 9 9 8 9" />
        </Svg>
      );
    case 'file':
      return (
        <Svg {...common}>
          <Path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <Polyline points="13 2 13 9 20 9" />
        </Svg>
      );
    case 'files':
      return (
        <Svg {...common}>
          <Path d="M15 2H9a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6z" />
          <Polyline points="15 2 15 6 19 6" />
          <Path d="M5 7H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
        </Svg>
      );
    case 'file-minus':
      return (
        <Svg {...common}>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Polyline points="14 2 14 8 20 8" />
          <Line x1="9" y1="15" x2="15" y2="15" />
        </Svg>
      );
    case 'file-output':
      return (
        <Svg {...common}>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Polyline points="14 2 14 8 20 8" />
          <Path d="M9 15h6" />
          <Polyline points="12 12 15 15 12 18" />
        </Svg>
      );
    case 'file-type':
      return (
        <Svg {...common}>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Polyline points="14 2 14 8 20 8" />
          <Path d="M9 13h6" />
          <Path d="M12 13v6" />
        </Svg>
      );
    case 'scan':
      return (
        <Svg {...common}>
          <Path d="M3 7V5a2 2 0 0 1 2-2h2" />
          <Path d="M17 3h2a2 2 0 0 1 2 2v2" />
          <Path d="M21 17v2a2 2 0 0 1-2 2h-2" />
          <Path d="M7 21H5a2 2 0 0 1-2-2v-2" />
          <Line x1="7" y1="12" x2="17" y2="12" />
        </Svg>
      );
    case 'camera':
      return (
        <Svg {...common}>
          <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <Circle cx="12" cy="13" r="4" />
        </Svg>
      );
    case 'award':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="8" r="6" />
          <Path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </Svg>
      );
    case 'table':
      return (
        <Svg {...common}>
          <Rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <Line x1="3" y1="9" x2="21" y2="9" />
          <Line x1="3" y1="15" x2="21" y2="15" />
          <Line x1="9" y1="3" x2="9" y2="21" />
        </Svg>
      );
    case 'pen-tool':
      return (
        <Svg {...common}>
          <Path d="m12 19 7-7 3 3-7 7-3-3z" />
          <Path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <Path d="m2 2 7.586 7.586" />
          <Circle cx="11" cy="11" r="2" />
        </Svg>
      );
    case 'copy':
      return (
        <Svg {...common}>
          <Rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <Path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </Svg>
      );
    case 'check':
      return (
        <Svg {...common}>
          <Polyline points="20 6 9 17 4 12" />
        </Svg>
      );
    case 'trash':
    case 'clear':
      return (
        <Svg {...common}>
          <Polyline points="3 6 5 6 21 6" />
          <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </Svg>
      );
    case 'arrow-left':
      return (
        <Svg {...common}>
          <Line x1="19" y1="12" x2="5" y2="12" />
          <Polyline points="12 19 5 12 12 5" />
        </Svg>
      );
    case 'arrow-right':
      return (
        <Svg {...common}>
          <Line x1="5" y1="12" x2="19" y2="12" />
          <Polyline points="12 5 19 12 12 19" />
        </Svg>
      );
    case 'refresh':
      return (
        <Svg {...common}>
          <Polyline points="23 4 23 10 17 10" />
          <Path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </Svg>
      );
    case 'globe':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="10" />
          <Line x1="2" y1="12" x2="22" y2="12" />
          <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </Svg>
      );
    case 'shield':
      return (
        <Svg {...common}>
          <Path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3z" />
          <Polyline points="9 12 11 14 15 10" />
        </Svg>
      );
    case 'mail':
      return (
        <Svg {...common}>
          <Rect x="2" y="4" width="20" height="16" rx="2" />
          <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </Svg>
      );
    case 'message':
      return (
        <Svg {...common}>
          <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </Svg>
      );
    default:
      return (
        <Svg {...common}>
          <Rect x="3" y="3" width="7" height="7" rx="1.5" />
          <Rect x="14" y="3" width="7" height="7" rx="1.5" />
          <Rect x="3" y="14" width="7" height="7" rx="1.5" />
          <Rect x="14" y="14" width="7" height="7" rx="1.5" />
        </Svg>
      );
  }
};
