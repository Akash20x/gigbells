import { CardMediaKind, hasCardMediaForStyle } from "../../misc";

const CardImage = ({
  cardImg,
  mediaKind,
  style,
}: {
  cardImg: string;
  mediaKind?: CardMediaKind;
  style: 'image' | 'text_image' | 'gif';
}) => {
  const hasMedia = hasCardMediaForStyle(cardImg, mediaKind, style);

  return (
    <>
      {hasMedia &&
        <div className="relative flex-1 flex-col justify-center items-center font-bold uppercase rounded-xl text-center -z-0">
            <img
              src={cardImg}
              alt="Card Image"
              className="h-full w-full rounded-xl object-cover"
            />                              
        </div>
      }
    </>

  )
}

export default CardImage
