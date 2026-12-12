import { Text } from "react-native";
import AppText from "./AppText";

export const BRAND_GRADIENT_COLORS = ["#0CA88D", "#2779B6", "#6D2ED0"];

const hexToRgb = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

const gradientColorsRgb = BRAND_GRADIENT_COLORS.map(hexToRgb);

const gradientColorAt = (position) => {
  const scaled =
    Math.min(Math.max(position, 0), 1) * (gradientColorsRgb.length - 1);
  const index = Math.min(
    Math.floor(scaled),
    gradientColorsRgb.length - 2,
  );
  const mix = scaled - index;
  const from = gradientColorsRgb[index];
  const to = gradientColorsRgb[index + 1];
  const [red, green, blue] = from.map((value, i) =>
    Math.round(value + (to[i] - value) * mix),
  );

  return `rgb(${red}, ${green}, ${blue})`;
};

const GradientText = ({ text, style }) => {
  const isLatin = /^[\u0000-\u024F\u1E00-\u1EFF\u2000-\u206F]+$/.test(text);

  if (!isLatin) {
    return (
      <AppText style={[style, { color: BRAND_GRADIENT_COLORS[1] }]}>
        {text}
      </AppText>
    );
  }

  const characters = Array.from(text);
  const lastIndex = Math.max(characters.length - 1, 1);

  return (
    <AppText style={style}>
      {characters.map((character, index) => (
        <Text
          key={`${index}-${character}`}
          style={{ color: gradientColorAt(index / lastIndex) }}
        >
          {character}
        </Text>
      ))}
    </AppText>
  );
};

export default GradientText;
