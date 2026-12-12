import Svg, { Path } from "react-native-svg";

const Tick02Icon = ({
  width = 24,
  height = 24,
  color = "#FFFFFF",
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
      d="M5 14L8.5 17.5L19 6.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default Tick02Icon;
