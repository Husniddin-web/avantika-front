declare module "react-simple-maps" {
  import type {
    ComponentType,
    CSSProperties,
    KeyboardEventHandler,
    MouseEventHandler,
    ReactNode,
    SVGProps,
  } from "react";

  type Coordinate = readonly [number, number];

  type GeographyDatum = {
    rsmKey: string;
    svgPath?: string;
    [key: string]: unknown;
  };

  type GeographyStyle = {
    default?: CSSProperties;
    hover?: CSSProperties;
    pressed?: CSSProperties;
  };

  export const ComposableMap: ComponentType<
    SVGProps<SVGSVGElement> & {
      width?: number;
      height?: number;
      projection?: string | ((...args: unknown[]) => unknown);
      projectionConfig?: Record<string, unknown>;
    }
  >;

  export const Geographies: ComponentType<{
    geography: unknown;
    children: (args: {
      geographies: GeographyDatum[];
      outline?: GeographyDatum;
      borders?: GeographyDatum;
      path?: unknown;
      projection?: unknown;
    }) => ReactNode;
    className?: string;
  }>;

  export const Geography: ComponentType<
    SVGProps<SVGPathElement> & {
      geography: GeographyDatum;
      style?: GeographyStyle;
    }
  >;

  export const Marker: ComponentType<
    SVGProps<SVGGElement> & {
      coordinates: Coordinate;
      children?: ReactNode;
      onMouseEnter?: MouseEventHandler<SVGGElement>;
      onMouseLeave?: MouseEventHandler<SVGGElement>;
      onFocus?: SVGProps<SVGGElement>["onFocus"];
      onBlur?: SVGProps<SVGGElement>["onBlur"];
      onKeyDown?: KeyboardEventHandler<SVGGElement>;
      style?: GeographyStyle;
    }
  >;

  export const Line: ComponentType<
    Omit<SVGProps<SVGPathElement>, "from" | "to"> & {
      from?: Coordinate;
      to?: Coordinate;
      coordinates?: Coordinate[];
    }
  >;
}
