import type { ReactDoctorConfig } from "react-doctor/api";

export default {
  ignore: {
    paths: [
      "supabase/functions/**",
      "dist/**"
    ]
  }
} satisfies ReactDoctorConfig;
