import type { ReactDoctorConfig } from "react-doctor/api";

export default {
  ignore: [
    "supabase/functions/**",
    "dist/**"
  ]
} satisfies ReactDoctorConfig;
