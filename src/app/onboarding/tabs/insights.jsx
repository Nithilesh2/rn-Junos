import { StyleSheet, View } from "react-native";
import AppText from "../../../components/AppText";
import QuickActionsFab from "../../../components/QuickActionsFab";

const Insights = () => {
  return (
    <View style={styles.screen}>
      <AppText>Insights</AppText>
      <QuickActionsFab />
    </View>
  )
}

export default Insights

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
