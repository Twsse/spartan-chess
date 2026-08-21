
import { defaultPieces } from "react-chessboard";
import type { PieceRenderObject } from "react-chessboard";

type SpartanPieceProps = {
  fill?: string;
  square?: string;
  svgStyle?: React.CSSProperties;
};

/** Spartan army artwork (used by pychess) lives in public/pieces/{key}.svg. */
function SpartanPieceImage({
  pieceKey,
  props,
}: {
  pieceKey: string;
  props?: SpartanPieceProps;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/pieces/${pieceKey}.svg`}
      alt=""
      style={{ width: "100%", height: "100%", ...props?.svgStyle }}
    />
  );
}

const spartanPieces: PieceRenderObject = {
  bH: (props) => <SpartanPieceImage pieceKey="bH" props={props} />,
  bC: (props) => <SpartanPieceImage pieceKey="bC" props={props} />,
  bL: (props) => <SpartanPieceImage pieceKey="bL" props={props} />,
  bG: (props) => <SpartanPieceImage pieceKey="bG" props={props} />,
  bW: (props) => <SpartanPieceImage pieceKey="bW" props={props} />,
  bK: (props) => <SpartanPieceImage pieceKey="bK" props={props} />,
};

export const boardPieces: PieceRenderObject = {
  ...defaultPieces,
  ...spartanPieces,
};
