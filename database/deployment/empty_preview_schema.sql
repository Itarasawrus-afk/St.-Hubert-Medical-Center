-- Empty dashboard preview schema. Select the existing project database before applying.
-- Source: repository analytics structure, type alignments and view definitions.
-- The preview also supplies the patient status relation and a live visit-summary view.

CREATE TABLE `algy` (
  `ALG_ID` varchar(3) NOT NULL,
  `ALG_NAME` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`ALG_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `diag` (
  `DIAG_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `DIG_TOT` decimal(12,2) DEFAULT NULL,
  `DIG_EN` datetime DEFAULT NULL,
  `DIG_SEQ` int DEFAULT NULL,
  `DIG_CD` varchar(20) DEFAULT NULL,
  `DIG_DES` varchar(200) DEFAULT NULL,
  `DSTAT_CD` int DEFAULT NULL,
  `DSTAT_DES` varchar(100) DEFAULT NULL,
  `DTYPE_CD` int DEFAULT NULL,
  `DTYPE_DES` varchar(100) DEFAULT NULL,
  `ROM_ID` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`DIAG_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `dpmt` (
  `DEP_ID` varchar(20) NOT NULL,
  `DEP_NAME` varchar(100) DEFAULT NULL,
  `DEP_DES` varchar(200) DEFAULT NULL,
  `DEP_LOC` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`DEP_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `eqpm` (
  `EQP_ID` varchar(20) NOT NULL,
  `EQP_NAME` varchar(100) DEFAULT NULL,
  `TYPE_CD` int DEFAULT NULL,
  `TYPE_DES` varchar(100) DEFAULT NULL,
  `EQP_CAT__1` varchar(50) DEFAULT NULL,
  `EQP_CAT__2` varchar(50) DEFAULT NULL,
  `EQP_CAT__3` varchar(50) DEFAULT NULL,
  `MODL_NO` varchar(50) DEFAULT NULL,
  `STRG_LOC` varchar(100) DEFAULT NULL,
  `ESTAT_CD` int DEFAULT NULL,
  `ESTAT_DES` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`EQP_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `invn` (
  `INVN_ID` bigint NOT NULL AUTO_INCREMENT,
  `MAT_SKU` varchar(20) NOT NULL,
  `INGTN_TS` datetime NOT NULL,
  `OPEN_QTY` decimal(12,2) DEFAULT NULL,
  `OPEN_STF` varchar(20) DEFAULT NULL,
  `RCVD_QTY` decimal(12,2) DEFAULT NULL,
  `RCVD_STF` varchar(20) DEFAULT NULL,
  `ISSD_QTY` decimal(12,2) DEFAULT NULL,
  `ISSD_STF` varchar(20) DEFAULT NULL,
  `CLSD_QTY` decimal(12,2) DEFAULT NULL,
  `CLSD_STF` varchar(20) DEFAULT NULL,
  `VRFC_STF` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`INVN_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `material` (
  `MATERIAL_ID` bigint NOT NULL AUTO_INCREMENT,
  `MATERIAL_TYPE` varchar(20) NOT NULL,
  `SOURCE_MAT_SKU` varchar(20) NOT NULL,
  PRIMARY KEY (`MATERIAL_ID`),
  UNIQUE KEY `uq_material_material_type_source_mat_sku` (`MATERIAL_TYPE`,`SOURCE_MAT_SKU`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `mdcn` (
  `MED_ID` varchar(20) NOT NULL,
  `MED_NAME` varchar(100) DEFAULT NULL,
  `TYPE_CD` int DEFAULT NULL,
  `TYPE_DES` varchar(100) DEFAULT NULL,
  `FORM_CD` int DEFAULT NULL,
  `FORM_DES` varchar(100) DEFAULT NULL,
  `STRN_NO` decimal(10,2) DEFAULT NULL,
  `STRN_UN` varchar(10) DEFAULT NULL,
  `STRG_CD` int DEFAULT NULL,
  `STRG_DES` varchar(100) DEFAULT NULL,
  `FMQTY_NO` decimal(10,2) DEFAULT NULL,
  `FMQTY_UN` varchar(10) DEFAULT NULL,
  `MSTAT_CD` int DEFAULT NULL,
  `MSTAT_DES` varchar(100) DEFAULT NULL,
  `EXP_MON` int DEFAULT NULL,
  `UN_P_CS` int DEFAULT NULL,
  `COST_UN` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`MED_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `medt` (
  `MEDT_RECORD_ID` bigint NOT NULL AUTO_INCREMENT,
  `MEDT_ID` varchar(20) NOT NULL,
  `TEAM_NO` int DEFAULT NULL,
  `STF_ID` varchar(20) NOT NULL,
  `ROLE_CD` int DEFAULT NULL,
  `ROLE_DES` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`MEDT_RECORD_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `patn` (
  `PAT_ID` varchar(20) NOT NULL,
  `F_NAME` varchar(50) DEFAULT NULL,
  `L_NAME` varchar(50) DEFAULT NULL,
  `M_NAME` varchar(50) DEFAULT NULL,
  `GEN_CD` int DEFAULT NULL,
  `GEN_DES` varchar(50) DEFAULT NULL,
  `DT_BRT` date DEFAULT NULL,
  `CON_NO` varchar(30) DEFAULT NULL,
  `EM_ADD` varchar(150) DEFAULT NULL,
  `EC_F_NAME` varchar(50) DEFAULT NULL,
  `EC_L_NAME` varchar(50) DEFAULT NULL,
  `EC_M_NAME` varchar(50) DEFAULT NULL,
  `EC_CON_NO` varchar(30) DEFAULT NULL,
  `B_TYPE` varchar(10) DEFAULT NULL,
  `MAR_ST` varchar(30) DEFAULT NULL,
  `NAT_ID_S` varchar(50) DEFAULT NULL,
  `NAT_ID_T` varchar(50) DEFAULT NULL,
  `NAT_ID_N` varchar(100) DEFAULT NULL,
  `NAT_ID_E` date DEFAULT NULL,
  PRIMARY KEY (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `trtm` (
  `TRTM_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `TRTM_TOT` decimal(12,2) DEFAULT NULL,
  `TRTM_EN` datetime DEFAULT NULL,
  `TTYPE_CD` int DEFAULT NULL,
  `TTYPE_DES` varchar(100) DEFAULT NULL,
  `TRTM_CD` varchar(20) DEFAULT NULL,
  `TSTAT_CD` int DEFAULT NULL,
  `TRTM_DES` varchar(200) DEFAULT NULL,
  `TSTAT_DES` varchar(100) DEFAULT NULL,
  `TRTM_SEQ` int DEFAULT NULL,
  PRIMARY KEY (`TRTM_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `vist` (
  `VISIT_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `PAT_ID` varchar(20) NOT NULL,
  `MEDT_ID` varchar(20) DEFAULT NULL,
  `VIS_EN` datetime DEFAULT NULL,
  `VIS_EX` datetime DEFAULT NULL,
  `VSTAT_CD` int DEFAULT NULL,
  `VSTAT_DES` varchar(100) DEFAULT NULL,
  `VTYPE_CD` int DEFAULT NULL,
  `VTYPE_DES` varchar(100) DEFAULT NULL,
  `ROM_ID` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`VISIT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `vndr` (
  `VEN_ACC` varchar(20) NOT NULL,
  `VEN_NAME` varchar(100) DEFAULT NULL,
  `VEN_TYPE` varchar(50) DEFAULT NULL,
  `LCNS_NO` varchar(30) DEFAULT NULL,
  `CTRY_NAME` varchar(50) DEFAULT NULL,
  `CTRY_CD` varchar(10) DEFAULT NULL,
  `CTRY_CON_NO` varchar(30) DEFAULT NULL,
  `VSTAT_CD` int DEFAULT NULL,
  `VSTAT_DES` varchar(100) DEFAULT NULL,
  `INGST_TMSTMP` datetime DEFAULT NULL,
  PRIMARY KEY (`VEN_ACC`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `appt` (
  `REFR_NO` varchar(20) NOT NULL,
  `PAT_ID` varchar(20) NOT NULL,
  `APT_TIME` datetime DEFAULT NULL,
  `CTD_ID` varchar(20) DEFAULT NULL,
  `DOC_ID` varchar(20) DEFAULT NULL,
  `ASTAT_CD` int DEFAULT NULL,
  `ASTAT_DES` varchar(100) DEFAULT NULL,
  `ATYPE_CD` int DEFAULT NULL,
  `ATYPE_DES` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`REFR_NO`),
  KEY `ix_appt_pat_id` (`PAT_ID`),
  CONSTRAINT `fk_appt_pat_id_patn` FOREIGN KEY (`PAT_ID`) REFERENCES `patn` (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `bill` (
  `BILL_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `PAT_ID` varchar(20) NOT NULL,
  `BILL_DATE` date DEFAULT NULL,
  `BILL_AMT` decimal(12,2) DEFAULT NULL,
  `BSTAT_CD` int DEFAULT NULL,
  `BSTAT_DES` varchar(100) DEFAULT NULL,
  `BTYPE_CD` int DEFAULT NULL,
  PRIMARY KEY (`BILL_ID`),
  KEY `ix_bill_pat_id` (`PAT_ID`),
  CONSTRAINT `fk_bill_pat_id_patn` FOREIGN KEY (`PAT_ID`) REFERENCES `patn` (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `insr` (
  `POL_NO` varchar(30) NOT NULL,
  `PAT_ID` varchar(20) NOT NULL,
  `COM_NAME` varchar(100) DEFAULT NULL,
  `ITYPE_CD` int DEFAULT NULL,
  `ITYPE_DES` varchar(100) DEFAULT NULL,
  `POL_ST` date DEFAULT NULL,
  `POL_ED` date DEFAULT NULL,
  `ISTAT_CD` int DEFAULT NULL,
  `ISTAT_DES` varchar(100) DEFAULT NULL,
  `CON_NO` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`POL_NO`),
  KEY `ix_insr_pat_id` (`PAT_ID`),
  CONSTRAINT `fk_insr_pat_id_patn` FOREIGN KEY (`PAT_ID`) REFERENCES `patn` (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `mdbl` (
  `MDBL_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `PAT_ID` varchar(20) NOT NULL,
  `BILL_DATE` date DEFAULT NULL,
  `BILL_AMT` decimal(12,2) DEFAULT NULL,
  `BSTAT_CD` int DEFAULT NULL,
  `BSTAT_DES` varchar(100) DEFAULT NULL,
  `BTYPE_CD` int DEFAULT NULL,
  PRIMARY KEY (`MDBL_ID`),
  KEY `ix_mdbl_pat_id` (`PAT_ID`),
  CONSTRAINT `fk_mdbl_pat_id_patn` FOREIGN KEY (`PAT_ID`) REFERENCES `patn` (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `pmnt` (
  `PMNT_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `PAT_ID` varchar(20) NOT NULL,
  `BTYPE_CD` varchar(20) DEFAULT NULL,
  `TOT_PMNT` decimal(12,2) DEFAULT NULL,
  `PMNT_TMS` int DEFAULT NULL,
  `PMNT_NO` int DEFAULT NULL,
  `PMNT_DATE` date DEFAULT NULL,
  `PMNT_AMT` decimal(12,2) DEFAULT NULL,
  `METH_CD` int DEFAULT NULL,
  `METH_DES` varchar(100) DEFAULT NULL,
  `PSTAT_CD` int DEFAULT NULL,
  `PSTAT_DES` varchar(100) DEFAULT NULL,
  `PMNT_IF` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`PMNT_ID`),
  KEY `ix_pmnt_pat_id` (`PAT_ID`),
  CONSTRAINT `fk_pmnt_pat_id_patn` FOREIGN KEY (`PAT_ID`) REFERENCES `patn` (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `ptal` (
  `PATIENT_ALLERGY_ID` bigint NOT NULL AUTO_INCREMENT,
  `PAT_ID` varchar(20) NOT NULL,
  `ALG_ID` varchar(3) NOT NULL,
  `SVR_CD` int DEFAULT NULL,
  `SVR_DES` varchar(100) DEFAULT NULL,
  `RCT_CD` int DEFAULT NULL,
  `RCT_DES` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`PATIENT_ALLERGY_ID`),
  KEY `ix_ptal_pat_id` (`PAT_ID`),
  KEY `ix_ptal_alg_id` (`ALG_ID`),
  CONSTRAINT `fk_ptal_alg_id_algy` FOREIGN KEY (`ALG_ID`) REFERENCES `algy` (`ALG_ID`),
  CONSTRAINT `fk_ptal_pat_id_patn` FOREIGN KEY (`PAT_ID`) REFERENCES `patn` (`PAT_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `roms` (
  `ROOM_RECORD_ID` bigint NOT NULL AUTO_INCREMENT,
  `ROM_ID` varchar(20) NOT NULL,
  `DEP_ID` varchar(20) DEFAULT NULL,
  `PRPS_CD` int DEFAULT NULL,
  `PRPS_DES` varchar(100) DEFAULT NULL,
  `RTYPE_CD` int DEFAULT NULL,
  `RTYPE_DES` varchar(100) DEFAULT NULL,
  `CPCT_NO` int DEFAULT NULL,
  PRIMARY KEY (`ROOM_RECORD_ID`),
  KEY `ix_roms_dep_id` (`DEP_ID`),
  CONSTRAINT `fk_roms_dep_id_dpmt` FOREIGN KEY (`DEP_ID`) REFERENCES `dpmt` (`DEP_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `sply` (
  `SPL_ID` varchar(20) NOT NULL,
  `MAT_SKU` varchar(20) NOT NULL,
  `MATERIAL_ID` bigint NOT NULL,
  `VEN_ACC` varchar(20) DEFAULT NULL,
  `BTCH_NO` varchar(30) DEFAULT NULL,
  `BTCH_SZ` int DEFAULT NULL,
  `MFG_DATE` date DEFAULT NULL,
  `SPL_QTY` decimal(12,2) DEFAULT NULL,
  `SPL_UOM` varchar(10) DEFAULT NULL,
  `SPL_UCT` decimal(12,2) DEFAULT NULL,
  `WHS_LOC` varchar(50) DEFAULT NULL,
  `PAL_ID` varchar(20) DEFAULT NULL,
  `RCVD_DATE` date DEFAULT NULL,
  `RCVD_QTY` decimal(12,2) DEFAULT NULL,
  `RCVD_STF` varchar(20) DEFAULT NULL,
  `VRFC_DATE` date DEFAULT NULL,
  `VRFC_STF` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`SPL_ID`),
  KEY `ix_sply_material_id` (`MATERIAL_ID`),
  KEY `ix_sply_ven_acc` (`VEN_ACC`),
  CONSTRAINT `fk_sply_material_id_material` FOREIGN KEY (`MATERIAL_ID`) REFERENCES `material` (`MATERIAL_ID`),
  CONSTRAINT `fk_sply_ven_acc_vndr` FOREIGN KEY (`VEN_ACC`) REFERENCES `vndr` (`VEN_ACC`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `stff` (
  `STAFF_RECORD_ID` bigint NOT NULL AUTO_INCREMENT,
  `STF_ID` varchar(20) NOT NULL,
  `F_NAME` varchar(50) DEFAULT NULL,
  `L_NAME` varchar(50) DEFAULT NULL,
  `M_NAME` varchar(50) DEFAULT NULL,
  `GEN_CD` int DEFAULT NULL,
  `GEN_DES` varchar(20) DEFAULT NULL,
  `DT_BRT` date DEFAULT NULL,
  `DEP_ID` varchar(20) DEFAULT NULL,
  `ROLE_CD` int DEFAULT NULL,
  `ROLE_DES` varchar(100) DEFAULT NULL,
  `CON_NO` varchar(30) DEFAULT NULL,
  `EM_ADD` varchar(150) DEFAULT NULL,
  `STAT_CD` int DEFAULT NULL,
  `STAT_DES` varchar(100) DEFAULT NULL,
  `HIRE_DATE` date DEFAULT NULL,
  `ROLE_DATE` date DEFAULT NULL,
  `SAL_YR` decimal(12,2) DEFAULT NULL,
  `SAL_MN` decimal(12,2) DEFAULT NULL,
  `INGST_TMSTMP` datetime DEFAULT NULL,
  PRIMARY KEY (`STAFF_RECORD_ID`),
  KEY `ix_stff_dep_id` (`DEP_ID`),
  CONSTRAINT `fk_stff_dep_id_dpmt` FOREIGN KEY (`DEP_ID`) REFERENCES `dpmt` (`DEP_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `tmmd` (
  `TMMD_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) NOT NULL,
  `MEDS_TOT` decimal(12,2) DEFAULT NULL,
  `MEDS_SEQ` int DEFAULT NULL,
  `MED_ID` varchar(20) NOT NULL,
  `QTY_NO` decimal(12,2) DEFAULT NULL,
  `DOS_CD` int DEFAULT NULL,
  `DOS_DES` varchar(100) DEFAULT NULL,
  `FREQ_CD` int DEFAULT NULL,
  `FREQ_DES` varchar(100) DEFAULT NULL,
  `RUTE_CD` int DEFAULT NULL,
  `RUTE_DES` varchar(100) DEFAULT NULL,
  `UNIT_DOS` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`TMMD_ID`),
  KEY `ix_tmmd_med_id` (`MED_ID`),
  CONSTRAINT `fk_tmmd_med_id_mdcn` FOREIGN KEY (`MED_ID`) REFERENCES `mdcn` (`MED_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `vpmt` (
  `VPMT_ID` bigint NOT NULL AUTO_INCREMENT,
  `REFR_NO` varchar(20) DEFAULT NULL,
  `SPL_ID` varchar(20) NOT NULL,
  `SPL_CST` decimal(12,2) DEFAULT NULL,
  `PMNT_TRM` int DEFAULT NULL,
  `TRM_NO` int DEFAULT NULL,
  `VPMT_AMT` decimal(12,2) DEFAULT NULL,
  `PMNT_DATE` date DEFAULT NULL,
  `PMNT_DUE` decimal(12,2) DEFAULT NULL,
  `VPSTATUS_CD` int DEFAULT NULL,
  `VPSTATUS_DES` varchar(100) DEFAULT NULL,
  `VEN_ACC` varchar(20) DEFAULT NULL,
  `ACC_NO` varchar(20) DEFAULT NULL,
  `WRE_NO` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`VPMT_ID`),
  KEY `ix_vpmt_ven_acc` (`VEN_ACC`),
  KEY `ix_vpmt_spl_id` (`SPL_ID`),
  CONSTRAINT `fk_vpmt_spl_id_sply` FOREIGN KEY (`SPL_ID`) REFERENCES `sply` (`SPL_ID`),
  CONSTRAINT `fk_vpmt_ven_acc_vndr` FOREIGN KEY (`VEN_ACC`) REFERENCES `vndr` (`VEN_ACC`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

ALTER TABLE `vpmt`
    MODIFY COLUMN `PMNT_DUE` DECIMAL(21,13) DEFAULT NULL;

ALTER TABLE `bill`
    MODIFY COLUMN `BTYPE_CD` VARCHAR(20) DEFAULT NULL;

ALTER TABLE `mdbl`
    MODIFY COLUMN `BTYPE_CD` VARCHAR(20) DEFAULT NULL;

ALTER TABLE vist
    ADD COLUMN VIS_EX_DATE DATE GENERATED ALWAYS AS (DATE(VIS_EX)) STORED,
    ADD INDEX idx_vist_exit_date_patient (VIS_EX_DATE, PAT_ID);

CREATE TABLE patient_record_status (
  PAT_ID VARCHAR(20) NOT NULL,
  IS_ACTIVE TINYINT(1) NOT NULL DEFAULT 1,
  UPDATED_BY VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (PAT_ID),
  CONSTRAINT fk_patient_record_status_patient FOREIGN KEY (PAT_ID) REFERENCES patn (PAT_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE SQL SECURITY INVOKER VIEW `vw_visit_los` AS
SELECT
    v.VISIT_ID,
    v.REFR_NO,
    v.PAT_ID,
    v.MEDT_ID,
    v.ROM_ID,
    v.VIS_EN,
    v.VIS_EX,
    v.VSTAT_CD,
    v.VSTAT_DES,
    v.VTYPE_CD,
    v.VTYPE_DES,
    CASE
        WHEN v.VIS_EN IS NOT NULL
         AND v.VIS_EX IS NOT NULL
         AND v.VIS_EX >= v.VIS_EN
        THEN ROUND(TIMESTAMPDIFF(SECOND, v.VIS_EN, v.VIS_EX) / 86400, 4)
        ELSE NULL
    END AS LOS_DAYS,
    CASE
        WHEN v.VIS_EN IS NOT NULL
         AND v.VIS_EX IS NOT NULL
         AND v.VIS_EX >= v.VIS_EN
        THEN TIMESTAMPDIFF(HOUR, v.VIS_EN, v.VIS_EX)
        ELSE NULL
    END AS LOS_HOURS
FROM vist v;

CREATE SQL SECURITY INVOKER VIEW `vw_daily_patient_flow` AS
SELECT
    DATE(VIS_EN) AS flow_date,
    COUNT(*) AS visit_entries,
    COUNT(DISTINCT PAT_ID) AS distinct_patients_entered
FROM vist
WHERE VIS_EN IS NOT NULL
GROUP BY DATE(VIS_EN);

CREATE SQL SECURITY INVOKER VIEW `vw_daily_visit_exits` AS
SELECT
    DATE(VIS_EX) AS exit_date,
    COUNT(*) AS visit_exits,
    COUNT(DISTINCT PAT_ID) AS distinct_patients_exited
FROM vist
WHERE VIS_EX IS NOT NULL
GROUP BY DATE(VIS_EX);

CREATE SQL SECURITY INVOKER VIEW `vw_patient_30d_subsequent_visit` AS
WITH ordered_visits AS (
    SELECT
        v.VISIT_ID,
        v.PAT_ID,
        v.REFR_NO,
        v.VIS_EN,
        v.VIS_EX,
        LEAD(v.VIS_EN) OVER (
            PARTITION BY v.PAT_ID
            ORDER BY v.VIS_EN, v.VISIT_ID
        ) AS NEXT_VISIT_EN
    FROM vist v
    WHERE v.PAT_ID IS NOT NULL
)
SELECT
    VISIT_ID,
    PAT_ID,
    REFR_NO,
    VIS_EN,
    VIS_EX,
    NEXT_VISIT_EN,
    CASE
        WHEN VIS_EX IS NOT NULL
         AND NEXT_VISIT_EN IS NOT NULL
         AND NEXT_VISIT_EN >= VIS_EX
         AND NEXT_VISIT_EN <= DATE_ADD(VIS_EX, INTERVAL 30 DAY)
        THEN 1 ELSE 0
    END AS SUBSEQUENT_VISIT_WITHIN_30D,
    CASE
        WHEN VIS_EX IS NOT NULL AND NEXT_VISIT_EN IS NOT NULL
         AND NEXT_VISIT_EN >= VIS_EX
        THEN TIMESTAMPDIFF(DAY, VIS_EX, NEXT_VISIT_EN)
        ELSE NULL
    END AS DAYS_TO_NEXT_VISIT
FROM ordered_visits;

CREATE SQL SECURITY INVOKER VIEW `vw_patient_30d_visit_summary` AS
SELECT
    PAT_ID,
    COUNT(*) AS eligible_completed_visits,
    SUM(SUBSEQUENT_VISIT_WITHIN_30D) AS visits_followed_by_30d_subsequent_visit,
    ROUND(
        100.0 * SUM(SUBSEQUENT_VISIT_WITHIN_30D) / NULLIF(COUNT(*), 0),
        2
    ) AS pct_visits_followed_by_30d_subsequent_visit
FROM vw_patient_30d_subsequent_visit
WHERE VIS_EX IS NOT NULL
GROUP BY PAT_ID;

CREATE SQL SECURITY INVOKER VIEW `vw_diagnosis_profile` AS
SELECT
    DIG_CD,
    DIG_DES,
    DSTAT_CD,
    DSTAT_DES,
    DTYPE_CD,
    DTYPE_DES,
    COUNT(*) AS diagnosis_records,
    COUNT(DISTINCT REFR_NO) AS distinct_visit_references,
    SUM(COALESCE(DIG_TOT, 0)) AS recorded_diagnosis_cost
FROM diag
GROUP BY
    DIG_CD, DIG_DES, DSTAT_CD, DSTAT_DES, DTYPE_CD, DTYPE_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_treatment_activity` AS
SELECT
    TTYPE_CD,
    TTYPE_DES,
    TRTM_CD,
    TRTM_DES,
    TSTAT_CD,
    TSTAT_DES,
    COUNT(*) AS treatment_records,
    COUNT(DISTINCT REFR_NO) AS distinct_visit_references,
    SUM(COALESCE(TRTM_TOT, 0)) AS recorded_treatment_cost
FROM trtm
GROUP BY TTYPE_CD, TTYPE_DES, TRTM_CD, TRTM_DES, TSTAT_CD, TSTAT_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_medication_utilization` AS
SELECT
    m.MED_ID,
    m.MED_NAME,
    m.TYPE_DES AS medicine_type,
    m.FORM_DES AS dosage_form,
    COUNT(t.TMMD_ID) AS prescription_lines,
    COUNT(DISTINCT t.REFR_NO) AS distinct_visit_references,
    SUM(COALESCE(t.QTY_NO, 0)) AS total_quantity_recorded
FROM mdcn m
LEFT JOIN tmmd t ON t.MED_ID = m.MED_ID
GROUP BY m.MED_ID, m.MED_NAME, m.TYPE_DES, m.FORM_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_department_workforce` AS
SELECT
    d.DEP_ID,
    d.DEP_NAME,
    d.DEP_LOC,
    COUNT(DISTINCT s.STF_ID) AS distinct_staff_members,
    COUNT(s.STAFF_RECORD_ID) AS staff_records,
    SUM(COALESCE(s.SAL_YR, 0)) AS sum_recorded_annual_salary,
    SUM(COALESCE(s.SAL_MN, 0)) AS sum_recorded_monthly_salary
FROM dpmt d
LEFT JOIN stff s ON s.DEP_ID = d.DEP_ID
GROUP BY d.DEP_ID, d.DEP_NAME, d.DEP_LOC;

CREATE SQL SECURITY INVOKER VIEW `vw_appointment_trends` AS
SELECT
    DATE(APT_TIME) AS appointment_date,
    ATYPE_CD,
    ATYPE_DES,
    ASTAT_CD,
    ASTAT_DES,
    COUNT(*) AS appointment_count,
    COUNT(DISTINCT PAT_ID) AS distinct_patients
FROM appt
WHERE APT_TIME IS NOT NULL
GROUP BY DATE(APT_TIME), ATYPE_CD, ATYPE_DES, ASTAT_CD, ASTAT_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_billing_summary` AS
SELECT
    BILL_DATE,
    BSTAT_CD,
    BSTAT_DES,
    BTYPE_CD,
    COUNT(*) AS bill_count,
    COUNT(DISTINCT PAT_ID) AS distinct_patients_billed,
    SUM(COALESCE(BILL_AMT, 0)) AS total_billed_amount,
    AVG(BILL_AMT) AS average_bill_amount
FROM bill
GROUP BY BILL_DATE, BSTAT_CD, BSTAT_DES, BTYPE_CD;

CREATE SQL SECURITY INVOKER VIEW `vw_patient_payment_summary` AS
SELECT
    PMNT_DATE,
    METH_CD,
    METH_DES,
    PSTAT_CD,
    PSTAT_DES,
    COUNT(*) AS payment_records,
    COUNT(DISTINCT PAT_ID) AS distinct_paying_patients,
    SUM(COALESCE(PMNT_AMT, 0)) AS total_payment_amount
FROM pmnt
GROUP BY PMNT_DATE, METH_CD, METH_DES, PSTAT_CD, PSTAT_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_insurance_coverage` AS
SELECT
    COM_NAME,
    ITYPE_CD,
    ITYPE_DES,
    ISTAT_CD,
    ISTAT_DES,
    COUNT(*) AS policy_count,
    COUNT(DISTINCT PAT_ID) AS covered_patients,
    MIN(POL_ST) AS earliest_policy_start,
    MAX(POL_ED) AS latest_policy_end
FROM insr
GROUP BY COM_NAME, ITYPE_CD, ITYPE_DES, ISTAT_CD, ISTAT_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_vendor_payment_summary` AS
SELECT
    v.VEN_ACC,
    v.VEN_NAME,
    v.VEN_TYPE,
    v.CTRY_NAME,
    p.VPSTATUS_CD,
    p.VPSTATUS_DES,
    COUNT(*) AS payment_terms,
    SUM(COALESCE(p.VPMT_AMT, 0)) AS total_payment_amount,
    SUM(COALESCE(p.PMNT_DUE, 0)) AS total_remaining_due
FROM vndr v
JOIN vpmt p ON p.VEN_ACC = v.VEN_ACC
GROUP BY
    v.VEN_ACC, v.VEN_NAME, v.VEN_TYPE, v.CTRY_NAME,
    p.VPSTATUS_CD, p.VPSTATUS_DES;

CREATE SQL SECURITY INVOKER VIEW `vw_inventory_daily_movement` AS
SELECT
    DATE(INGTN_TS) AS movement_date,
    MAT_SKU,
    COUNT(*) AS inventory_records,
    SUM(COALESCE(OPEN_QTY, 0)) AS opening_quantity,
    SUM(COALESCE(RCVD_QTY, 0)) AS received_quantity,
    SUM(COALESCE(ISSD_QTY, 0)) AS issued_quantity,
    SUM(COALESCE(CLSD_QTY, 0)) AS closed_quantity
FROM invn
GROUP BY DATE(INGTN_TS), MAT_SKU;

CREATE SQL SECURITY INVOKER VIEW `vw_supply_procurement` AS
SELECT
    s.VEN_ACC,
    v.VEN_NAME,
    s.MATERIAL_ID,
    m.MATERIAL_TYPE,
    m.SOURCE_MAT_SKU,
    COUNT(*) AS supply_lots,
    SUM(COALESCE(s.SPL_QTY, 0)) AS total_supplied_quantity,
    SUM(COALESCE(s.SPL_QTY, 0) * COALESCE(s.SPL_UCT, 0)) AS estimated_supply_value,
    SUM(COALESCE(s.RCVD_QTY, 0)) AS total_received_quantity
FROM sply s
LEFT JOIN vndr v ON v.VEN_ACC = s.VEN_ACC
LEFT JOIN material m ON m.MATERIAL_ID = s.MATERIAL_ID
GROUP BY
    s.VEN_ACC, v.VEN_NAME, s.MATERIAL_ID,
    m.MATERIAL_TYPE, m.SOURCE_MAT_SKU;

CREATE SQL SECURITY INVOKER VIEW `vw_room_capacity_reference` AS
SELECT
    r.DEP_ID,
    d.DEP_NAME,
    r.ROM_ID,
    r.PRPS_DES AS room_purpose,
    r.RTYPE_DES AS room_type,
    r.CPCT_NO AS configured_capacity
FROM roms r
LEFT JOIN dpmt d ON d.DEP_ID = r.DEP_ID;

CREATE SQL SECURITY INVOKER VIEW patient_30d_visit_summary_cache AS SELECT PAT_ID, eligible_completed_visits, visits_followed_by_30d_subsequent_visit, pct_visits_followed_by_30d_subsequent_visit FROM vw_patient_30d_visit_summary;
