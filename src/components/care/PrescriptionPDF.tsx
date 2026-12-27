import {
  Document,
  Font,
  Image,
  Page,
  Path,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ClinicDetails } from "@/src/components/booking/BookingPDF";
import { formatTime } from "@/src/lib/appointmentDate";
import type { PaperPrescription } from "@/src/lib/careTypes";
import {
  capitalize,
  describeMedicine,
  formatAge,
  formatDays,
  formatLongDate,
  formatMedicine,
  formatNextVisit,
  formatTeeth,
  getTotal,
  TIMES,
} from "@/src/lib/doses";
import { getQrPath } from "@/src/lib/qr";

// A medicine name must never be split in the middle of a word
Font.registerHyphenationCallback((word) => [word]);

const INK = "#0a363b";
const MUTE = "#45646a";
const LINE = "#d7e5e0";

const styles = StyleSheet.create({
  page: { padding: 42, color: INK, fontFamily: "Helvetica" },
  // On the page itself, a line height would leave the page number empty
  content: { flexGrow: 1, fontSize: 10.5, lineHeight: 1.4 },
  between: { flexDirection: "row", justifyContent: "space-between", gap: 20 },
  header: { paddingBottom: 14, marginBottom: 16, borderBottomWidth: 3, borderBottomColor: "#70e1d1" },
  mute: { color: MUTE, fontSize: 9 },
  bold: { fontFamily: "Helvetica-Bold" },
  facts: { flexDirection: "row", gap: 12, marginBottom: 14 },
  fact: { flex: 1 },
  row: { flexDirection: "row", gap: 6, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: LINE },
  footer: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto", paddingTop: 24 },
  signature: { width: 190, paddingTop: 6, borderTopWidth: 1, borderTopColor: INK, textAlign: "center" },
});

// How wide each column is: medicine, three times, food, days, total
const WIDTHS = ["31%", "12%", "12%", "12%", "13%", "9%", "11%"];

export default function PrescriptionPDF({
  prescription,
  clinic,
  shareUrl,
  isCorrected,
}: {
  prescription: PaperPrescription;
  clinic: ClinicDetails;
  shareUrl?: string;
  isCorrected: boolean;
}) {
  const { patient, doctor, medicines, tests, signedAt, advice } = prescription;
  const qr = shareUrl && getQrPath(shareUrl);

  return (
    <Document title={`Prescription for ${patient.name}`} author={clinic.clinicName}>
      <Page size="A4" style={styles.page}>
        <View style={styles.content}>
          <View style={[styles.between, styles.header]}>
            <View>
              {/* A PDF picture has no alt text */}
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src="/email-logo.png" style={{ width: 130, marginBottom: 8 }} />
              <Text style={styles.mute}>{clinic.address}</Text>
              <Text style={styles.mute}>{clinic.phone}</Text>
            </View>
            <View style={{ textAlign: "right" }}>
              <Text style={[styles.bold, { fontSize: 13 }]}>{doctor.name}</Text>
              <Text style={styles.mute}>{doctor.specialty}</Text>
              {!!doctor.registrationNumber && (
                <Text style={styles.mute}>Reg. no. {doctor.registrationNumber}</Text>
              )}
            </View>
          </View>

          <View style={styles.facts}>
            <Fact title="Patient" text={patient.name} />
            <Fact title="Age" text={formatAge(patient.dateOfBirth, signedAt) || "Not given"} />
            <Fact title="Date" text={formatLongDate(signedAt)} />
            <Fact
              title="Allergies"
              text={patient.allergies.map(capitalize).join(", ") || "None known"}
              color={patient.allergies.length ? "#8a2c25" : undefined}
            />
          </View>
          <View style={styles.facts}>
            <Fact
              title="Problem"
              text={[prescription.problem, formatTeeth(prescription.teeth).toLowerCase()].filter(Boolean).join(", ")}
            />
          </View>

          {medicines.length > 0 && (
            <View style={{ marginBottom: 18 }}>
              <View fixed style={[styles.row, { borderBottomColor: INK, borderBottomWidth: 1.5 }]}>
                {["Medicine", ...TIMES, "Food", "For", "Total"].map((title, index) => (
                  <Text key={title} style={[styles.mute, { width: WIDTHS[index] }]}>{title}</Text>
                ))}
              </View>
              {medicines.map((item) => (
                <View key={item.medicineId} style={styles.row} wrap={false}>
                  <View style={{ width: WIDTHS[0] }}>
                    <Text style={styles.bold}>{formatMedicine(item)}</Text>
                    <Text style={styles.mute}>{describeMedicine(item)}</Text>
                  </View>
                  {[
                    ...item.times.map((isOn) => (isOn ? capitalize(item.amount) : "No")),
                    item.food,
                    formatDays(item.days),
                    getTotal(item),
                  ].map((text, index) => (
                    <Text key={index} style={{ width: WIDTHS[index + 1] }}>{text}</Text>
                  ))}
                </View>
              ))}
            </View>
          )}

          <View style={styles.facts}>
            {tests.length > 0 && (
              <Fact
                title="Tests"
                text={tests
                  .map(({ name, preparation }) => (preparation ? `${name}, ${preparation.toLowerCase()}` : name))
                  .join("\n")}
              />
            )}
            <Fact title="Next visit" text={formatNextVisit(prescription.nextVisit)} />
          </View>
          {!!advice && <View style={styles.facts}><Fact title="Advice" text={advice} /></View>}

          <View style={styles.footer} wrap={false}>
            {qr ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Svg width={72} height={72} viewBox={`0 0 ${qr.size} ${qr.size}`}>
                  <Path d={qr.path} fill={INK} />
                </Svg>
                <Text style={[styles.mute, { width: 120 }]}>Scan to open this prescription on your phone.</Text>
              </View>
            ) : <View />}
            <View style={styles.signature}>
              <Text>Signed by {doctor.name}</Text>
              <Text style={styles.mute}>{formatLongDate(signedAt)} at {formatTime(signedAt)}</Text>
              {isCorrected && <Text style={styles.mute}>Corrected copy</Text>}
            </View>
          </View>
        </View>
        {/* A second sheet must still say whose it is */}
        <View fixed style={{ position: "absolute", bottom: 16, left: 42, right: 42 }}>
          <Text
            style={[styles.mute, { textAlign: "right" }]}
            render={({ pageNumber, totalPages }) =>
              totalPages > 1 ? `${patient.name}, page ${pageNumber} of ${totalPages}` : ""
            }
          />
        </View>
      </Page>
    </Document>
  );
}

function Fact({ title, text, color }: { title: string; text: string; color?: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.mute}>{title}</Text>
      <Text style={[styles.bold, color ? { color } : {}]}>{text}</Text>
    </View>
  );
}
