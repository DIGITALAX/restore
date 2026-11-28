import { useContext } from "react";
import { LangContext } from "../modules/LangProvider";
import { LangState } from "../types/common.types";

const useLang = (): LangState => useContext(LangContext);

export default useLang;
