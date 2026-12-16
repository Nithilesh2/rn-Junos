import Svg, { Path } from "react-native-svg";

const ArrowDownIcon = ({
  width = 24,
  height = 24,
  color = "#161616",
  strokeWidth = 1.5,
  ...props
}) => (
  <Svg
    viewBox="0 0 24 24"
    width={width}
    height={height}
    fill="none"
    {...props}
  >
    <Path
      d="M6 9C6 9 10.4189 15 12 15C13.5812 15 18 9 18 9"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ArrowDownIcon;
