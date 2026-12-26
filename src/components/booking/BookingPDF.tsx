"use client";

import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, color: "#08324a", fontFamily: "Helvetica", fontSize: 12 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    fontSize: 16,
    fontWeight: "bold",
  },
  logo: { width: 32, height: 32 },
  serial: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginVertical: 28,
    padding: 24,
    borderRadius: 16,
    backgroundColor: "#0277c5",
    color: "#ffffff",
  },
  number: { fontSize: 72, fontWeight: "bold", lineHeight: 1 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 6 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 24,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#d3e1e9",
  },
  label: { color: "#476676" },
  value: { fontWeight: "bold", textAlign: "right", maxWidth: "70%" },
  notes: { marginTop: 24, lineHeight: 1.6 },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 40,
    right: 40,
    fontSize: 10,
    color: "#476676",
    lineHeight: 1.5,
  },
});

export interface BookingDetails {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  service: string;
  doctor: string;
  date: string;
  time: string;
  /** Old bookings have no serial number or queue link. */
  serial?: number;
  trackingUrl?: string;
}

export interface ClinicDetails {
  clinicName: string;
  address: string;
  phone: string;
  contactEmail: string;
}

export default function BookingPDF({
  data,
  clinic,
}: {
  data: BookingDetails;
  clinic: ClinicDetails;
}) {
  const rows = [
    ["Name", data.patientName],
    ["Email", data.patientEmail],
    ["Phone", data.patientPhone],
    ["Treatment", data.service],
    ["Dentist", data.doctor],
    ["Day", data.date],
    ["Time", data.time],
  ];

  return (
    <Document title="Your appointment" author={clinic.clinicName}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* A PDF picture has no alt text */}
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/logo-mark.png" style={styles.logo} />
          <Text>{clinic.clinicName}</Text>
        </View>

        {data.serial && data.trackingUrl ? (
          <View style={styles.serial}>
            <Text style={styles.number}>{data.serial}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>You are number {data.serial}</Text>
              <Link src={data.trackingUrl} style={{ color: "#ffffff" }}>
                Follow the live queue on the day
              </Link>
            </View>
          </View>
        ) : (
          <Text style={[styles.title, { marginVertical: 28 }]}>Your appointment</Text>
        )}

        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}

        <Text style={styles.notes}>
          Please arrive 15 minutes before your time, and bring any dental
          records or X-rays you have. If you need another time, tell us at least
          24 hours before.
        </Text>

        <Text style={styles.footer}>
          {clinic.address}
          {"\n"}
          {clinic.phone}, {clinic.contactEmail}
        </Text>
      </Page>
    </Document>
  );
}
