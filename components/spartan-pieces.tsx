import { defaultPieces } from "react-chessboard";
import type { PieceRenderObject } from "react-chessboard";

type SpartanPieceProps = {
  fill?: string;
  square?: string;
  svgStyle?: React.CSSProperties;
};

/**
 * Shared shield silhouette for all five Spartan piece types (Hoplite, Warlord,
 * General, Lieutenant, Captain) with a distinguishing emblem and monogram, since
 * react-chessboard ships no artwork for pieces outside the standard chess set.
 */
function ShieldPiece({
  emblem,
  monogram,
  props,
}: {
  emblem: React.ReactNode;
  monogram: string;
  props?: SpartanPieceProps;
}) {
  const fill = props?.fill ?? "#3a3a3a";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 45 45"
      width="100%"
      height="100%"
      style={props?.svgStyle}
    >
      <path
        d="M 22.5,4 C 30,7 37,8 37,8 C 37,24 33,34 22.5,41 C 12,34 8,24 8,8 C 8,8 15,7 22.5,4 z"
        style={{
          fill,
          stroke: "#000000",
          strokeWidth: 1.5,
          strokeLinejoin: "round",
        }}
      />
      {emblem}
      <text
        x="22.5"
        y="27"
        textAnchor="middle"
        style={{
          fontSize: "13px",
          fontWeight: "bold",
          fill: "#ffffff",
          stroke: "none",
          fontFamily: "serif",
        }}
      >
        {monogram}
      </text>
    </svg>
  );
}

const spartanPieces: PieceRenderObject = {
  bH: (props) => (
    <ShieldPiece
      monogram="H"
      props={props}
      emblem={
        <path
          d="M 22.5,7 L 22.5,20"
          style={{ stroke: "#c0a060", strokeWidth: 2 }}
        />
      }
    />
  ),
  bC: (props) => (
    <ShieldPiece
      monogram="C"
      props={props}
      emblem={
        <path
          d="M 14,15 L 22.5,10 L 31,15"
          style={{ fill: "none", stroke: "#c0a060", strokeWidth: 2 }}
        />
      }
    />
  ),
  bL: (props) => (
    <ShieldPiece
      monogram="L"
      props={props}
      emblem={
        <>
          <path
            d="M 14,13 L 22.5,8 L 31,13"
            style={{ fill: "none", stroke: "#c0a060", strokeWidth: 2 }}
          />
          <path
            d="M 14,18 L 22.5,13 L 31,18"
            style={{ fill: "none", stroke: "#c0a060", strokeWidth: 2 }}
          />
        </>
      }
    />
  ),
  bG: (props) => (
    <ShieldPiece
      monogram="G"
      props={props}
      emblem={
        <path
          d="M 22.5,6 L 24.5,11.5 L 30,11.5 L 25.5,15 L 27.5,20.5 L 22.5,17 L 17.5,20.5 L 19.5,15 L 15,11.5 L 20.5,11.5 z"
          style={{ fill: "#c0a060", stroke: "none" }}
        />
      }
    />
  ),
  bW: (props) => (
    <ShieldPiece
      monogram="W"
      props={props}
      emblem={
        <>
          <path
            d="M 14,8 L 31,20"
            style={{ stroke: "#c0a060", strokeWidth: 2 }}
          />
          <path
            d="M 31,8 L 14,20"
            style={{ stroke: "#c0a060", strokeWidth: 2 }}
          />
        </>
      }
    />
  ),
};

export const boardPieces: PieceRenderObject = {
  ...defaultPieces,
  ...spartanPieces,
};
