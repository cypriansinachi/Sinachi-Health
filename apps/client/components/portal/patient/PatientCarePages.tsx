/**
 * Patient care pages. Each page lives in `./care/*`; these aliases keep the
 * route files' imports stable.
 */
export { ProviderDirectory as PatientProviderDirectory } from './care/ProviderDirectory';
export { MedicalRecords as PatientMedicalRecords } from './care/RecordsLibrary';
export { NcdCenter as PatientNcdCenter } from './care/NcdCenter';
export { TribeHub as PatientTribeHub } from './care/TribeHub';
